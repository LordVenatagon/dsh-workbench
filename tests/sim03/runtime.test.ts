import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmdirSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { type ConnectorOptions } from '../../src/sim03/connector.ts';
import { Sim03Runtime } from '../../src/sim03/runtime.ts';
import { startSimulator } from './simulator.ts';

type Snapshot = NonNullable<ReturnType<Sim03Runtime['query']>>;
type Authorization = { epoch: string; sources: ReadonlySet<string> };
type Checkpoint = {
  step: number;
  phase: string;
  complete: string;
  plan: string;
  revisions: number;
  deployments: Record<string, string>;
};

const oracle: Checkpoint[] = JSON.parse(readFileSync(new URL('oracle.json', import.meta.url), 'utf8'));
const options = { timeout: 20_000 };

async function setup(t: TestContext, connectorOptions: ConnectorOptions = {}, onDisk = false) {
  const pm = await startSimulator('pm', 'demand');
  t.after(() => pm.close());
  const ci = await startSimulator('ci', 'pipeline');
  t.after(() => ci.close());
  const directory = onDisk ? mkdtempSync(join(tmpdir(), 'dsh-sim03-test-')) : undefined;
  const dbPath = directory ? join(directory, 'test.sqlite') : ':memory:';
  const authorizations = new Map<string, Authorization>([
    ['alice', { epoch: '1', sources: new Set(['pm', 'ci']) }],
    ['bob', { epoch: '1', sources: new Set(['pm']) }],
  ]);
  const secrets = new Map([['pm-secret', pm.secret], ['ci-secret', ci.secret]]);
  const clients = new Set<Sim03Runtime>();

  function open(mappingVersion?: 'sim03-v1' | 'sim03-v2') {
    const runtime = new Sim03Runtime({
      dbPath,
      namespaceId: 'sim',
      workspaceId: 'http',
      sources: [
        { id: 'pm', kind: 'demand', origin: pm.url, credentialRef: 'pm-secret' },
        { id: 'ci', kind: 'pipeline', origin: ci.url, credentialRef: 'ci-secret', demandSource: 'pm' },
      ],
      authorize: scope => authorizations.get(scope),
      credentials: async (scope, reference) => {
        if (!authorizations.get(scope)?.sources.has(reference.replace('-secret', ''))) return;
        return secrets.get(reference);
      },
      connectorOptions,
      mappingVersion,
    });
    clients.add(runtime);
    return runtime;
  }

  function close(runtime: Sim03Runtime) {
    if (clients.delete(runtime)) runtime.close();
  }

  t.after(() => {
    for (const runtime of clients) close(runtime);
    if (directory) {
      for (const path of [dbPath, dbPath + '-wal', dbPath + '-shm', dbPath + '-journal']) {
        if (existsSync(path)) unlinkSync(path);
      }
      rmdirSync(directory);
    }
  });
  return {
    pm, ci, authorizations, secrets, open, close, runtime: open(),
    advance(step: number) { pm.advance(step); ci.advance(step); },
  };
}

function view(runtime: Sim03Runtime, scope = 'alice'): Snapshot {
  const result = runtime.query(scope);
  assert.ok(result, 'authorized scope should have a context');
  return result;
}

function entity(snapshot: Snapshot, source: string, key: string, type: string) {
  return snapshot.entities.find(item => item.ref.id === JSON.stringify([source, key]) && item.ref.type === type);
}

function requirement(snapshot: Snapshot) {
  const result = entity(snapshot, 'pm', 'R1', 'work.requirement');
  assert.ok(result, 'R1 should be visible');
  return result;
}

function state(data: Record<string, unknown>) {
  assert.ok(data.state && typeof data.state === 'object');
  return data.state as Record<string, unknown>;
}

function dateValue(value: unknown) {
  assert.ok(value && typeof value === 'object' && 'value' in value);
  return value.value;
}

function plan(snapshot: Snapshot) {
  const milestone = entity(snapshot, 'pm', 'R1', 'schedule.milestone');
  assert.ok(milestone, 'delivery milestone should be visible');
  return dateValue(milestone.data.currentPlan);
}

function deployments(snapshot: Snapshot) {
  const entries = snapshot.entities.filter(item => item.ref.type === 'delivery.deployment');
  return Object.fromEntries(entries.map(item => {
    const id: string = JSON.parse(item.ref.id)[1];
    const deployment = state(item.data);
    const label = deployment.validity === 'revoked' ? 'revoked'
      : deployment.outcome === 'success' ? 'success'
        : deployment.execution === 'active' ? 'running' : 'unrecognized';
    return [id, label];
  }));
}

function reschedules(snapshot: Snapshot) {
  return snapshot.events.filter(event => event.type === 'rescheduled');
}

test('all 12 HTTP checkpoints match the independent business oracle', options, async t => {
  const h = await setup(t);
  for (const expected of oracle) {
    h.advance(expected.step);
    const report = await h.runtime.sync('alice');
    assert.equal(report.pm.state, 'ready', 'demand at step ' + expected.step);
    assert.equal(report.ci.state, 'ready', 'pipeline at step ' + expected.step);

    const snapshot = view(h.runtime);
    const demand = state(requirement(snapshot).data);
    assert.equal(demand.phase, expected.phase, 'phase at step ' + expected.step);
    assert.equal(demand.completion, expected.complete, 'formal completion at step ' + expected.step);
    assert.equal(plan(snapshot), expected.plan, 'date at step ' + expected.step);
    assert.equal(reschedules(snapshot).length, expected.revisions, 'changes at step ' + expected.step);
    assert.equal(snapshot.entities.filter(item => item.ref.type === 'schedule.revision').length, expected.revisions);
    assert.deepEqual(deployments(snapshot), expected.deployments, 'deployments at step ' + expected.step);
  }
  assert.ok(h.ci.requestCount('/v1/items') > oracle.length, 'pipeline inventory needs multiple HTTP pages');
  const completed = view(h.runtime);
  assert.ok(reschedules(completed).every(event => event.arrival === 'live'));
  const milestone = entity(completed, 'pm', 'R1', 'schedule.milestone');
  assert.equal(dateValue(milestone?.data.originalPlan), '2026-12-12');
  const links = completed.relations.map(relation => [
    relation.type, JSON.parse(relation.from.id)[1], JSON.parse(relation.to.id)[1],
  ]).sort();
  assert.deepEqual(links, [['retries', 'D3', 'D1'], ['reverts', 'RB1', 'D1']]);
});

test('same-source data remains partitioned across principals and revocation wins over in-flight HTTP', options, async t => {
  const h = await setup(t);
  h.advance(7);
  assert.equal((await h.runtime.sync('bob')).pm.state, 'ready');
  assert.equal(plan(view(h.runtime, 'bob')), '2026-12-16');
  assert.deepEqual(deployments(view(h.runtime, 'bob')), {});
  assert.equal(h.ci.requestCount('/v1/manifest'), 0);
  assert.equal(h.runtime.query('unknown'), undefined);
  await h.runtime.sync('alice');
  assert.deepEqual(deployments(view(h.runtime)), { D1: 'running' });

  h.pm.change('R1', { due: '2026-12-18' });
  await h.runtime.sync('alice');
  assert.equal(plan(view(h.runtime)), '2026-12-18');
  assert.equal(plan(view(h.runtime, 'bob')), '2026-12-16');

  h.advance(8);
  const hold = h.ci.hold('/v1/items');
  const sync = h.runtime.sync('alice');
  await hold.entered;
  try {
    h.authorizations.set('alice', { epoch: '2', sources: new Set(['pm']) });
    assert.deepEqual(deployments(view(h.runtime)), {});
    assert.equal(entity(view(h.runtime), 'ci', 'prod', 'delivery.environment'), undefined);
  } finally {
    hold.release();
  }
  assert.deepEqual(await sync, {});
  assert.deepEqual(deployments(view(h.runtime)), {});
  assert.equal(plan(view(h.runtime, 'bob')), '2026-12-16');

  h.authorizations.delete('alice');
  assert.equal(h.runtime.query('alice'), undefined);
  assert.equal(plan(view(h.runtime, 'bob')), '2026-12-16');
});

test('identical external IDs remain distinct across legitimate source instances', options, async t => {
  const west = await startSimulator('west', 'demand');
  t.after(() => west.close());
  const east = await startSimulator('east', 'demand');
  t.after(() => east.close());
  east.change('R1', { caption: 'separate source', due: '2026-12-19' });
  const sources = new Set(['west', 'east']);
  const runtime = new Sim03Runtime({
    dbPath: ':memory:',
    namespaceId: 'sim',
    workspaceId: 'http',
    sources: [
      { id: 'west', kind: 'demand', origin: west.url, credentialRef: 'west' },
      { id: 'east', kind: 'demand', origin: east.url, credentialRef: 'east' },
    ],
    authorize: () => ({ epoch: '1', sources }),
    credentials: async (_scope, reference) => reference === 'west' ? west.secret : east.secret,
  });
  t.after(() => runtime.close());

  const result = await runtime.sync('alice');
  assert.equal(result.west.state, 'ready');
  assert.equal(result.east.state, 'ready');
  const snapshot = view(runtime);
  const westRequirement = entity(snapshot, 'west', 'R1', 'work.requirement');
  const eastRequirement = entity(snapshot, 'east', 'R1', 'work.requirement');
  assert.ok(westRequirement && eastRequirement);
  assert.notEqual(eastRequirement.ref.id, westRequirement.ref.id);
  assert.equal(westRequirement.data.displayId, eastRequirement.data.displayId);
  assert.equal(eastRequirement.data.title, 'separate source');
  assert.notEqual(westRequirement.data.title, eastRequirement.data.title);
});

test('a pipeline grant cannot reveal deployments whose requirement belongs to a denied source', options, async t => {
  const h = await setup(t);
  h.advance(8);
  h.authorizations.set('bob', { epoch: '2', sources: new Set(['ci']) });
  assert.equal((await h.runtime.sync('bob')).ci.state, 'ready');
  const snapshot = view(h.runtime, 'bob');
  assert.deepEqual(deployments(snapshot), {});
  assert.equal(entity(snapshot, 'pm', 'R1', 'work.requirement'), undefined);
  assert.ok(entity(snapshot, 'ci', 'prod', 'delivery.environment'));
  assert.ok(snapshot.events.every(event => event.subject.type === 'delivery.environment'));
  assert.ok(snapshot.evidence.every(evidence => evidence.source.sourceInstanceId === 'ci'));
  assert.equal(h.pm.requestCount('/v1/manifest'), 0);
});

test('pinned inventory survives source mutation and expired snapshots retry from a new manifest', options, async t => {
  const h = await setup(t);
  const mutationGate = h.pm.hold('/v1/items');
  const earlier = h.runtime.sync('alice');
  await mutationGate.entered;
  h.pm.advance(2);
  mutationGate.release();
  assert.equal((await earlier).pm.state, 'ready');
  assert.equal(plan(view(h.runtime)), '2026-12-12');

  const initialManifestRequests = h.pm.requestCount('/v1/manifest');
  const expiredGate = h.pm.hold('/v1/items');
  const retried = h.runtime.sync('alice');
  await expiredGate.entered;
  h.pm.invalidateSnapshots();
  expiredGate.release();
  assert.equal((await retried).pm.state, 'ready');
  assert.equal(h.pm.requestCount('/v1/manifest') - initialManifestRequests, 2);
  assert.equal(plan(view(h.runtime)), '2026-12-14');
});

test('failed later page, version drift and same-version conflict preserve the last complete facts', options, async t => {
  const h = await setup(t, { retries: 0 });
  h.advance(7);
  const baseline = await h.runtime.sync('alice');
  h.advance(10);
  h.ci.fail('/v1/items', 503, 1, undefined, 1);
  const partial = await h.runtime.sync('alice');
  assert.equal(partial.pm.state, 'ready', 'pipeline failure must not halt the demand source');
  assert.deepEqual(deployments(view(h.runtime)), { D1: 'running' });
  assert.equal(partial.ci.state, 'stale');
  assert.equal(partial.ci.code, 'unavailable');
  assert.equal(partial.ci.cursor, baseline.ci.cursor);
  assert.equal(state(requirement(view(h.runtime)).data).phase, 'acceptance');

  const recovered = await h.runtime.sync('alice');
  assert.equal(recovered.ci.state, 'ready');
  assert.deepEqual(deployments(view(h.runtime)), oracle[10].deployments);

  h.pm.setVersion('unsupported');
  assert.equal((await h.runtime.sync('alice')).pm.code, 'version');
  assert.equal(state(requirement(view(h.runtime)).data).phase, 'acceptance');
  h.pm.setVersion('1');

  const originalTitle = requirement(view(h.runtime)).data.title;
  const originalCursor = (await h.runtime.sync('alice')).pm.cursor;
  h.pm.rewriteRow('R1', { caption: 'new content at the same source version' });
  const conflict = (await h.runtime.sync('alice')).pm;
  assert.equal(conflict.code, 'conflict');
  assert.equal(conflict.cursor, originalCursor);
  assert.equal(requirement(view(h.runtime)).data.title, originalTitle);
});

test('transaction failure and process reopen preserve a single fact-and-watermark commit', options, async t => {
  const h = await setup(t, {}, true);
  h.advance(2);
  const previous = (await h.runtime.sync('alice')).pm;
  const known = reschedules(view(h.runtime)).map(event => event.id);
  assert.equal(known.length, 1);

  h.advance(5);
  const injected = await h.runtime.sync('alice', {
    beforeCommit(source) {
      if (source === 'pm') throw new Error('simulated write failure');
    },
  });
  assert.equal(injected.pm.code, 'commit-failed');
  assert.equal(injected.pm.cursor, previous.cursor);
  assert.equal(plan(view(h.runtime)), '2026-12-14');
  assert.deepEqual(reschedules(view(h.runtime)).map(event => event.id), known);

  h.close(h.runtime);
  const reopened = h.open();
  assert.equal(reopened.query('alice')?.entities.length ?? 0, 0);
  const recovered = await reopened.sync('alice');
  assert.ok((recovered.pm.cursor ?? 0) > (previous.cursor ?? 0));
  assert.equal(plan(view(reopened)), '2026-12-16');
  const afterRecovery = reschedules(view(reopened)).map(event => event.id);
  assert.equal(afterRecovery.length, 2);
  assert.ok(afterRecovery.includes(known[0]));
  assert.equal(new Set(afterRecovery).size, afterRecovery.length);

  const replay = await reopened.sync('alice');
  assert.equal(replay.pm.cursor, recovered.pm.cursor);
  assert.deepEqual(reschedules(view(reopened)).map(event => event.id), afterRecovery);
});

test('audit holes fail closed until an explicit retention floor allows recovery', options, async t => {
  const h = await setup(t);
  h.advance(1);
  const before = (await h.runtime.sync('alice')).pm;
  const priorEvents = view(h.runtime).events.map(event => event.id);

  h.advance(5);
  h.pm.omitAudit(3);
  const gap = (await h.runtime.sync('alice')).pm;
  assert.equal(gap.code, 'audit-gap');
  assert.equal(gap.cursor, before.cursor);
  assert.equal(plan(view(h.runtime)), '2026-12-12');

  h.pm.trimAudit(5);
  const recovered = (await h.runtime.sync('alice')).pm;
  assert.equal(recovered.state, 'ready');
  assert.equal(recovered.historyIncomplete, true);
  assert.equal(plan(view(h.runtime)), '2026-12-16');
  const snapshot = view(h.runtime);
  assert.equal(snapshot.coverage.find(coverage => coverage.sourceInstanceId === 'pm')?.state, 'partial');
  assert.ok(priorEvents.every(id => snapshot.events.some(event => event.id === id)));
  const changes = reschedules(snapshot);
  assert.equal(changes.length, 1, 'the missing original reschedule must not be invented');
  assert.equal(changes[0].arrival, 'backfill');
  const revision = entity(snapshot, 'pm', 'R1:5', 'schedule.revision');
  assert.ok(revision);
  assert.equal(dateValue(revision.data.previous), '2026-12-14');
  assert.equal(dateValue(revision.data.next), '2026-12-16');

  h.pm.change('R1', { due: '2026-12-17' });
  h.pm.trimAudit(7);
  assert.equal((await h.runtime.sync('alice')).pm.historyIncomplete, true);
  const latest = view(h.runtime);
  assert.equal(plan(latest), '2026-12-17');
  assert.equal(reschedules(latest).length, 1);
  const selected = latest.resolutions.find(fact => fact.property === 'currentPlan')?.selectedAssertions[0];
  assert.ok(selected);
  const proofId = latest.assertions.find(fact => fact.id === selected)?.evidenceRefs[0];
  const proof = latest.evidence.find(evidence => evidence.id === proofId);
  assert.equal(proof?.source.resourceType, 'demand', 'the older audit entry must not attest the new date');
  assert.equal(proof?.source.revision, '6');
});

const invalidPredecessors: {
  description: string;
  patch: Record<string, string | number> | null;
  advanceOtherRow?: boolean;
}[] = [
  { description: 'missing predecessor', patch: null },
  { description: 'older revision', patch: { rev: 1 } },
  { description: 'same revision with different contents', patch: { rev: 2, due: '2026-12-13' } },
  { description: 'new revision inside the verified prefix', patch: { rev: 3 }, advanceOtherRow: true },
];

for (const { description, patch, advanceOtherRow } of invalidPredecessors) {
  test(`audit retention rejects ${description} for a known row`, options, async t => {
    const h = await setup(t);
    h.advance(1);
    if (advanceOtherRow) h.pm.change('R2', { table: 'demand', caption: 'Other demand', flow: 'DESIGN', due: '2026-12-15' });
    const baseline = (await h.runtime.sync('bob')).pm;
    assert.ok(baseline.cursor);
    const previous = view(h.runtime, 'bob');

    h.advance(5);
    const floor = baseline.cursor + 3;
    h.pm.trimAudit(floor);
    h.pm.rewriteAuditBefore(floor, before => patch === null ? null : { ...before, ...patch });

    const stale = (await h.runtime.sync('bob')).pm;
    assert.deepEqual(stale, { state: 'stale', code: 'conflict', cursor: baseline.cursor });
    const visible = view(h.runtime, 'bob');
    assert.deepEqual(visible.coverage, [{ sourceInstanceId: 'pm', scope: 'all', state: 'partial', cursor: String(baseline.cursor) }]);
    assert.deepEqual({ ...visible, coverage: previous.coverage, capabilities: previous.capabilities }, previous,
      'rejected audit leaves committed facts, evidence and events unchanged');
  });
}

test('audit retention accepts an exact prior row when the gap changed a different row', options, async t => {
  const h = await setup(t);
  h.advance(1);
  assert.equal((await h.runtime.sync('bob')).pm.cursor, 2);
  h.pm.change('R2', { table: 'demand', caption: 'Other demand', flow: 'DESIGN', due: '2026-12-15' });
  h.pm.change('R1', { due: '2026-12-14' });
  h.pm.trimAudit(4);

  assert.deepEqual((await h.runtime.sync('bob')).pm, { state: 'ready', cursor: 4, historyIncomplete: true });
  const visible = view(h.runtime, 'bob');
  assert.equal(plan(visible), '2026-12-14');
  assert.equal(reschedules(visible).length, 1);
  assert.equal(reschedules(visible)[0].arrival, 'backfill');
});

test('401 and 403 never retry or disclose prior pipeline facts', options, async t => {
  const h = await setup(t);
  h.advance(8);
  await h.runtime.sync('alice');
  assert.deepEqual(deployments(view(h.runtime)), oracle[8].deployments);

  const credential = h.secrets.get('ci-secret');
  assert.ok(credential);
  h.secrets.set('ci-secret', 'wrong-synthetic-credential');
  let before = h.ci.requestCount('/v1/manifest');
  const missing = (await h.runtime.sync('alice')).ci;
  assert.equal(missing.code, 'unauthorized');
  assert.equal(missing.state, 'blocked');
  assert.equal(h.ci.requestCount('/v1/manifest') - before, 1);
  assert.deepEqual(deployments(view(h.runtime)), {});

  h.secrets.set('ci-secret', credential);
  assert.equal((await h.runtime.sync('alice')).ci.state, 'ready');
  before = h.ci.requestCount('/v1/manifest');
  h.ci.fail('/v1/manifest', 403);
  const denied = (await h.runtime.sync('alice')).ci;
  assert.equal(denied.code, 'forbidden');
  assert.equal(denied.state, 'blocked');
  assert.equal(h.ci.requestCount('/v1/manifest') - before, 1);
  assert.deepEqual(deployments(view(h.runtime)), {});
});

test('429 respects Retry-After and bounded retries, and transient 503 can recover', options, async t => {
  const h = await setup(t, { retries: 1, retryBudgetMs: 50 });
  const before = () => h.pm.requestCount('/v1/manifest');

  let previous = before();
  h.pm.fail('/v1/manifest', 429, 1, '1');
  assert.equal((await h.runtime.sync('alice')).pm.code, 'limited');
  assert.equal(before() - previous, 1, 'Retry-After is outside the budget');

  previous = before();
  h.pm.fail('/v1/manifest', 429, 2, '0');
  assert.equal((await h.runtime.sync('alice')).pm.code, 'limited');
  assert.equal(before() - previous, 2, 'retry cap is enforced even with zero delay');

  previous = before();
  h.pm.fail('/v1/manifest', 429, 1, '0');
  assert.equal((await h.runtime.sync('alice')).pm.state, 'ready');
  assert.equal(before() - previous, 2);

  previous = before();
  h.pm.fail('/v1/manifest', 503);
  assert.equal((await h.runtime.sync('alice')).pm.state, 'ready');
  assert.equal(before() - previous, 2);
});

test('timeouts and explicit cancellation cannot commit work started under a stalled response', options, async t => {
  const h = await setup(t, { timeoutMs: 250, retries: 0 });
  const baseline = (await h.runtime.sync('alice')).pm.cursor;
  h.advance(2);
  let barrier = h.pm.hold('/v1/items');
  const delayed = h.runtime.sync('alice');
  await barrier.entered;
  try {
    const result = await delayed;
    assert.equal(result.pm.code, 'timeout');
    assert.equal(result.pm.cursor, baseline);
  } finally {
    barrier.release();
  }
  assert.equal(plan(view(h.runtime)), '2026-12-12');

  const control = new AbortController();
  barrier = h.pm.hold('/v1/items');
  const interrupted = h.runtime.sync('alice', { signal: control.signal });
  await barrier.entered;
  control.abort();
  try {
    const result = await interrupted;
    assert.equal(result.pm.code, 'cancelled');
    assert.equal(result.pm.cursor, baseline);
  } finally {
    barrier.release();
  }
  assert.equal(plan(view(h.runtime)), '2026-12-12');
  assert.equal((await h.runtime.sync('alice')).pm.state, 'ready');
  assert.equal(plan(view(h.runtime)), '2026-12-14');
});

test('unknown enterprise state and mapping correction never fabricate closure or live events', options, async t => {
  const h = await setup(t, {}, true);
  await h.runtime.sync('alice');
  h.pm.change('R1', { flow: 'REWORK_REVIEW' });
  assert.equal((await h.runtime.sync('alice')).pm.state, 'ready');
  const unknown = view(h.runtime);
  const stateBefore = state(requirement(unknown).data);
  assert.equal(stateBefore.sourceState, 'REWORK_REVIEW');
  assert.equal(stateBefore.completion, undefined);
  assert.ok(unknown.resolutions.some(fact => fact.property === 'state.completion' && fact.state === 'unknown'));
  const events = unknown.events.map(event => [event.id, event.type, event.arrival]);
  assert.ok(events.some(([, type, arrival]) => type === 'state-changed' && arrival === 'live'));

  h.close(h.runtime);
  const corrected = h.open('sim03-v2');
  assert.equal((await corrected.sync('alice')).pm.state, 'ready');
  const after = view(corrected);
  assert.equal(state(requirement(after).data).sourceState, 'REWORK_REVIEW');
  assert.equal(state(requirement(after).data).completion, 'not-complete');
  assert.deepEqual(after.events.map(event => [event.id, event.type, event.arrival]), events);
});
