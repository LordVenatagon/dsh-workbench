import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBackendRuntime } from '@worknerve/dsh-plugin/backend';
import { renderRequirements } from '@worknerve/dsh-plugin/client';
import { publicFixture } from '../fixtures/requirements.mjs';
import { runHarness } from '../harness/main.mjs';

const query = { capability: 'requirements.read' };
const unavailable = { status: 'unavailable' };
const expectedA = [{ id: 'R-101', title: 'Release preparation', plannedDate: '2026-12-18' }];
const expectedB = [{ id: 'R-102', title: 'Intake review', plannedDate: '2026-12-21' }];

test('built backend and built client agree with the independent A/B display expectations', async () => {
  assert.deepEqual(await runHarness(), [
    { subject: 'A', view: 'R-101 Release preparation · 2026-12-18' },
    { subject: 'B', view: 'R-102 Intake review · 2026-12-21' }
  ]);
});

test('scope is bound to each view and denied and missing targeted reads are indistinguishable', async t => {
  const fixture = publicFixture();
  const reads = [];
  const runtime = createBackendRuntime({
    ...fixture,
    source: {
      ...fixture.source,
      find(id) {
        reads.push(id);
        return fixture.source.find(id);
      }
    }
  });
  t.after(() => runtime.close());
  assert.equal(runtime.start(), 'started');
  const a = runtime.openView('A');
  const b = runtime.openView('B');
  assert.deepEqual(await a.query({ ...query, subject: 'B' }), {
    status: 'ok', coverage: 'complete', requirements: expectedA
  });
  assert.deepEqual(await b.query(query), { status: 'ok', coverage: 'complete', requirements: expectedB });
  assert.deepEqual(await a.query({ ...query, requirementId: 'R-102' }), unavailable);
  assert.deepEqual(await a.query({ ...query, requirementId: 'R-999' }), unavailable);
  assert.deepEqual(reads, ['R-101', 'R-102']);
  assert.deepEqual(await a.query({ capability: 'requirements.write' }), { status: 'unsupported' });
});

test('unknown coverage stays unknown even with an empty visible result', async t => {
  const runtime = createBackendRuntime(publicFixture('unknown'));
  t.after(() => runtime.close());
  assert.equal(runtime.start(), 'started');
  const view = runtime.openView('no grant');
  assert.deepEqual(await view.query(query), { status: 'ok', coverage: 'unknown', requirements: [] });
  assert.equal(await renderRequirements(view), 'Coverage unknown');
});

test('default startup denies reads without trusted ports and errors fail closed', async t => {
  const noPorts = createBackendRuntime();
  const broken = createBackendRuntime({
    ...publicFixture(),
    access: { mayRead() { throw new Error('private details'); } }
  });
  t.after(() => { noPorts.close(); broken.close(); });
  for (const runtime of [noPorts, broken]) {
    assert.equal(runtime.start(), 'started');
    assert.deepEqual(await runtime.openView('A').query(query), unavailable);
  }
});

test('queued cancellation and authorization changes apply before the source is read', async t => {
  const fixture = publicFixture();
  let readCount = 0;
  let grant = true;
  const runtime = createBackendRuntime({
    access: { mayRead: (subject, id) => grant && fixture.access.mayRead(subject, id) },
    source: {
      ...fixture.source,
      find(id) { readCount++; return fixture.source.find(id); }
    }
  });
  t.after(() => runtime.close());
  runtime.start();
  const view = runtime.openView('A');
  const controller = new AbortController();
  const cancelled = view.query(query, controller.signal);
  controller.abort();
  assert.deepEqual(await cancelled, { status: 'cancelled' });

  const pending = view.query({ ...query, requirementId: 'R-101' });
  grant = false;
  assert.deepEqual(await pending, unavailable);
  assert.equal(readCount, 0);
});

test('failed startup releases acquired resources in reverse and supports a clean retry', async t => {
  const events = [];
  let fail = true;
  const resource = name => () => {
    events.push('acquire ' + name);
    return () => events.push('release ' + name);
  };
  const runtime = createBackendRuntime({
    ...publicFixture(),
    resources: [resource('first'), resource('second'), () => {
      if (fail) throw new Error('fixture startup failure');
      return resource('third')();
    }]
  });
  t.after(() => runtime.close());
  assert.equal(runtime.start(), 'unavailable');
  assert.deepEqual(await runtime.openView('A').query(query), unavailable);
  assert.deepEqual(events, ['acquire first', 'acquire second', 'release second', 'release first']);
  fail = false;
  assert.equal(runtime.start(), 'started');
  assert.equal(runtime.start(), 'started');
  assert.deepEqual((await runtime.openView('A').query(query)).requirements, expectedA);
  assert.equal(runtime.close(), 'closed');
  assert.equal(runtime.close(), 'closed');
  assert.deepEqual(events.slice(4), [
    'acquire first', 'acquire second', 'acquire third', 'release third', 'release second', 'release first'
  ]);
});

test('UI unsubscription, runtime close and restart have separate lifetimes', async t => {
  const runtime = createBackendRuntime(publicFixture());
  t.after(() => runtime.close());
  const preStart = runtime.openView('A');
  runtime.start();
  assert.deepEqual(await preStart.query(query), unavailable);
  const a = runtime.openView('A');
  const b = runtime.openView('B');
  const received = [];
  const stopListening = a.onClose(() => received.push('A'));
  const keepListening = b.onClose(() => received.push('B'));
  stopListening();
  stopListening();
  assert.deepEqual((await a.query(query)).requirements, expectedA);
  const stale = a.query(query);
  assert.equal(runtime.close(), 'closed');
  keepListening();
  assert.deepEqual(received, ['B']);
  assert.deepEqual(await runtime.openView('A').query(query), unavailable);

  assert.equal(runtime.start(), 'started');
  assert.deepEqual(await stale, unavailable);
  assert.deepEqual(await b.query(query), unavailable);
  assert.deepEqual((await runtime.openView('B').query(query)).requirements, expectedB);
});

test('resource teardown attempts all releases and fences a failed generation', async () => {
  const events = [];
  const runtime = createBackendRuntime({
    ...publicFixture(),
    resources: [
      () => () => events.push('released'),
      () => () => { throw new Error('fixture release failure'); }
    ]
  });
  assert.equal(runtime.start(), 'started');
  const view = runtime.openView('A');
  assert.equal(runtime.close(), 'unavailable');
  assert.equal(runtime.close(), 'unavailable');
  assert.equal(runtime.start(), 'unavailable');
  assert.deepEqual(events, ['released']);
  assert.deepEqual(await view.query(query), unavailable);
});

test('default startup distinguishes an unavailable read from an unsupported capability', async t => {
  const runtime = createBackendRuntime();
  t.after(() => runtime.close());
  assert.equal(runtime.start(), 'started');
  const view = runtime.openView('A');
  assert.deepEqual(await view.query(query), unavailable);
  assert.deepEqual(await view.query({ capability: 'requirements.write' }), { status: 'unsupported' });
  assert.equal(runtime.close(), 'closed');
  assert.deepEqual(await view.query({ capability: 'requirements.write' }), unavailable);
});
