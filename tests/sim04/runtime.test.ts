import { strict as assert } from 'node:assert';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import type { Snapshot } from '../../src/sim03/adapter.ts';
import { collectionKey } from '../../src/sim04/rules.ts';
import { scenario } from './scenario.ts';

const oracle = JSON.parse(readFileSync(new URL('./oracle.json', import.meta.url), 'utf8'));
type View = Snapshot | undefined;

function id(view: View, source: string, externalId: string) {
  const result = view?.entities.find(row => row.sourceRefs[0].sourceInstanceId === source
    && row.sourceRefs[0].externalId === externalId);
  assert.ok(result, 'Expected source row ' + source + '/' + externalId);
  return result;
}

function visibleWork(view: View, source: string) {
  return view?.entities.filter(row => row.ref.type !== 'core.person' && row.sourceRefs[0].sourceInstanceId === source)
    .map(row => row.sourceRefs[0].externalId).sort();
}

function associations(view: View) {
  const refs = new Map(view?.entities.map(row => [row.ref.id, row.sourceRefs[0].externalId]));
  return view?.relations.filter(edge => edge.type === 'belongs_to')
    .map(edge => [refs.get(edge.from.id), refs.get(edge.to.id)]).sort();
}

test('maps independent wire formats and identical status labels to different evidence-backed states', async t => {
  const fixture = await scenario();
  t.after(fixture.close);
  const runtime = fixture.createRuntime();
  t.after(() => runtime.close());

  assert.equal((await runtime.sync('alice')).orchid.state, 'ready');
  const result = runtime.query('alice')!;
  const a = id(result, 'orchid', 'R1');
  const b = id(result, 'cedar', 'R1');
  assert.deepEqual(a.data.state, oracle.initial.orchid);
  assert.deepEqual(b.data.state, oracle.initial.cedar);
  assert.notEqual(a.ref.id, b.ref.id);
  assert.equal(a.sourceRefs[0].resourceType, 'initiative');
  assert.equal(b.sourceRefs[0].resourceType, 'request');
  assert.equal(a.data.completedAt, undefined);
  assert.ok(b.data.completedAt);
  assert.equal(result.capabilities.length, 2);
  assert.equal(new Set(result.capabilities.map(c => c.key)).size, 2);
  assert.deepEqual(result.coverage.map(c => c.state), ['partial', 'complete']);
  assert.deepEqual(result.coverage.map(c => c.cursor), [undefined, undefined]);
  assert.deepEqual(result.capabilities.map(c => c.coverage), result.coverage.map(c => c.scope));
  const unknown = id(result, 'orchid', 'R4');
  assert.deepEqual(unknown.data.state, {sourceState: 'VerifyManually'});
  assert.equal(result.resolutions.find(row => row.subject.id === unknown.ref.id
    && row.property === 'state.completion')?.state, 'unknown');
  const mapped = result.assertions.find(row => row.subject.id === b.ref.id && row.property === 'state.completion');
  assert.equal(mapped?.ruleRef, 'cedar-workflow');
  assert.equal(mapped?.ruleVersion, '1.0.0');
  assert.ok(result.evidence.some(evidence => mapped?.evidenceRefs.includes(evidence.id)));
  assert.deepEqual(associations(result), oracle.initialAssociations);
  await runtime.sync('alice');
  assert.deepEqual(runtime.query('alice'), result);
});

test('selects verified accounts, live responsibilities, confirmed parent and explicit follows', async t => {
  const fixture = await scenario();
  t.after(fixture.close);
  const runtime = fixture.createRuntime();
  t.after(() => runtime.close());
  await runtime.sync('alice');
  await runtime.sync('bob');

  const initial = runtime.query('alice')!;
  assert.equal(id(initial, 'orchid', 'ME').data.title, id(initial, 'orchid', 'COLLEAGUE').data.title);
  assert.deepEqual(visibleWork(runtime.perception('alice'), 'orchid'), oracle.orchidPersonalInitial);
  assert.deepEqual(visibleWork(runtime.query('bob'), 'orchid'), oracle.bobWork);
  assert.deepEqual(visibleWork(runtime.query('bob'), 'cedar'), []);
  assert.deepEqual(associations(runtime.query('bob')), []);
  assert.doesNotMatch(JSON.stringify(runtime.query('bob')), /OFFSCOPE|initiative.*R1|cedar-workflow/);
  assert.ok(runtime.query('alice')?.entities.some(row => row.data.title === 'Not followed'));
  assert.ok(!runtime.perception('alice')?.entities.some(row => row.data.title === 'Not followed'));

  fixture.change();
  await runtime.sync('alice');
  const result = runtime.query('alice')!;
  assert.deepEqual(visibleWork(runtime.perception('alice'), 'orchid'), oracle.orchidPersonalAfter);
  assert.deepEqual(associations(result), oracle.afterAssociations);
  const b = id(result, 'cedar', 'R1');
  assert.deepEqual(b.ref, id(initial, 'cedar', 'R1').ref);
  assert.equal((b.data.state as { completion: string }).completion, 'not-complete');
  assert.equal(b.data.completedAt, undefined);
  const reopened = result.events.filter(event => event.type === 'reopened');
  assert.equal(reopened.length, 1);
  assert.deepEqual(reopened[0].subject, b.ref);
  assert.equal(reopened[0].sourceRefs[0].sourceInstanceId, oracle.reopened.source);
  assert.equal(Date.parse(reopened[0].occurredAt.value), Date.parse(oracle.reopened.at));
  assert.equal(reopened[0].arrival, 'live');
  assert.notEqual(fixture.orchid.cursors.at(-1), 0);
  assert.notEqual(fixture.cedar.cursors.at(-1), 0);
});

test('page and increment failures preserve that unit while an independent unit commits', async t => {
  const fixture = await scenario();
  t.after(fixture.close);
  const runtime = fixture.createRuntime();
  t.after(() => runtime.close());
  await runtime.sync('alice');
  const initial = runtime.query('alice')!;
  fixture.change();
  for (const [fault, code] of [
    ['page', 'unavailable'], ['repeat', 'invalid'], ['gap', 'audit-gap'], ['wrong-view', 'conflict'],
  ] as const) {
    fixture.orchid.fault(fault);
    const result = await runtime.sync('alice');
    assert.equal(result.orchid.code, code);
    assert.equal(result.orchid.cursor, 11);
    assert.equal(result.cedar.state, 'ready');
    assert.equal(id(runtime.query('alice'), 'orchid', 'T1').revision, id(initial, 'orchid', 'T1').revision);
    assert.equal(runtime.query('alice')!.events.filter(event => event.type === 'reopened').length, 1);
  }
  fixture.orchid.fault();
  const failed = await runtime.sync('alice', { beforeCommit: source => {
    if (source === 'orchid') throw new Error('simulated transaction failure');
  }});
  assert.equal(failed.orchid.code, 'commit-failed');
  assert.equal(failed.orchid.cursor, 11);
  assert.equal((await runtime.sync('alice')).orchid.cursor, 14);
  assert.deepEqual(associations(runtime.query('alice')), oracle.afterAssociations);
});

test('known revocation fences in-flight results and source denial drops cached authorized facts', async t => {
  const fixture = await scenario();
  t.after(fixture.close);
  const runtime = fixture.createRuntime();
  t.after(() => runtime.close());
  await runtime.sync('alice');
  const page = fixture.orchid.pausePage();
  const inFlight = runtime.sync('alice');
  await page.started;
  fixture.grants.set('alice', {epoch: 'A2', sources: new Set(['cedar'])});
  assert.deepEqual(runtime.query('alice')?.entities, []);
  page.release();
  assert.deepEqual(await inFlight, {});
  await runtime.sync('alice');
  assert.equal(runtime.query('alice')?.coverage.length, 1);
  assert.deepEqual(visibleWork(runtime.query('alice'), 'orchid'), []);
  fixture.grants.set('alice', {epoch: 'A3', sources: new Set(['orchid', 'cedar'])});
  await runtime.sync('alice');
  fixture.orchid.fault('wrong-account');
  assert.equal((await runtime.sync('alice')).orchid.code, 'forbidden');
  assert.deepEqual(visibleWork(runtime.query('alice'), 'orchid'), []);
  fixture.orchid.fault('denied');
  assert.equal((await runtime.sync('alice')).orchid.state, 'blocked');
  assert.deepEqual(visibleWork(runtime.query('alice'), 'orchid'), []);
  assert.equal(runtime.query('alice')?.coverage[0].state, 'forbidden');
  assert.equal(runtime.query('alice')?.coverage[0].cursor, undefined);
});

test('restricts scope to credential-bound source views and restarts with a new baseline on contract change', async t => {
  const fixture = await scenario();
  t.after(fixture.close);
  const path = mkdtempSync(join(tmpdir(), 'sim04-'));
  t.after(() => rmSync(path, {recursive:true, force:true}));
  const file = join(path, 'store.sqlite');
  let runtime = fixture.createRuntime(file);
  try {
    const before = fixture.orchid.count();
    assert.deepEqual(await runtime.sync('unapproved'), {});
    assert.equal(fixture.orchid.count(), before);
    fixture.tokenOverrides.set('alice:orchid', fixture.orchid.token('teamB')!);
    assert.equal((await runtime.sync('alice')).orchid.code, 'forbidden');
    fixture.tokenOverrides.clear();
    await runtime.sync('alice');
    const original = runtime.query('alice')!;
    runtime.close();
    runtime = fixture.createRuntime(file);
    assert.deepEqual(runtime.query('alice')!.entities, []);
    await runtime.sync('alice');
    assert.deepEqual(runtime.query('alice'), original);
    assert.equal(fixture.orchid.cursors.at(-1), 11);
    runtime.close();

    runtime = fixture.createRuntime(file, 'teamNarrow');
    await runtime.sync('alice');
    assert.equal(fixture.orchid.cursors.at(-1), 0);
    assert.deepEqual(visibleWork(runtime.query('alice'), 'orchid'), oracle.bobWork);
    assert.ok(!runtime.query('alice')!.relations.some(edge => edge.to.id === id(runtime.query('alice'), 'orchid', 'R4').ref.id
      && edge.from.id === collectionKey('orchid', 'ME')));
  } finally {
    runtime.close();
  }
});

test('coalesces equivalent refreshes and only cancels a shared read after its last caller leaves', async t => {
  const fixture = await scenario();
  t.after(fixture.close);
  const runtime = fixture.createRuntime();
  t.after(() => runtime.close());
  const page = fixture.orchid.pausePage();
  const controller = new AbortController();
  const first = runtime.sync('alice', { signal: controller.signal });
  await page.started;
  const second = runtime.sync('alice');
  controller.abort();
  assert.deepEqual(await first, {});
  page.release();
  assert.equal((await second).orchid.state, 'ready');
  assert.deepEqual(fixture.orchid.cursors, [0]);

  const nextPage = fixture.orchid.pausePage();
  const cancel = new AbortController();
  fixture.change();
  const previous = runtime.query('alice')!;
  const sole = runtime.sync('alice', { signal: cancel.signal });
  await nextPage.started;
  cancel.abort();
  assert.deepEqual(await sole, {});
  nextPage.release();
  assert.equal(id(runtime.query('alice'), 'orchid', 'T1').revision, id(previous, 'orchid', 'T1').revision);
  const recovered = await runtime.sync('alice');
  assert.equal(recovered.orchid.cursor, 14);
  assert.ok(runtime.query('alice')!.revision > previous.revision);
});

test('uses reversible collection tuples without delimiter or Unicode collisions', () => {
  for (const parts of [['x','a:b','c'], ['x','a','b:c'], ['x','\u00e9',''], ['x','e\u0301','']]) {
    assert.deepEqual(JSON.parse(collectionKey(...parts)), parts);
  }
  assert.notEqual(collectionKey('a:b', 'c'), collectionKey('a', 'b:c'));
  assert.notEqual(collectionKey('\u00e9'), collectionKey('e\u0301'));
});
