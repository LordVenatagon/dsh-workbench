import test from 'node:test';
import assert from 'node:assert/strict';
import { calculation, freshness, validate, collect, repository } from '../engineering-snapshot.mjs';

const at = '2026-12-10T14:00:00Z', later = '2026-12-11T14:00:00Z', commit = 'a'.repeat(40), head = 'b'.repeat(40);
const delivery = 'c'.repeat(40);
const stageProofs = Object.fromEntries(['M01', 'M2', 'M3'].map((id) => [id, { coverage: true, exit: true }]));
const capability = (id = 'CAP-A', requires = []) => ({ id, title: id, stage: 'M01', module: 'F01', issue: 37, prs: [39], requires });
const accepted = (id = 'ACCEPT-A', c = 'CAP-A') => ({ id, type: 'accepted', capability: c, at, issue: 37, pr: 39,
  head, delivery, decisionComment: 100, verificationComment: 101 });
const registry = (events = [], capabilities = [capability()]) => ({ schemaVersion: 1, baselineId: 'WN-ENGINEERING-01',
  stages: [{ id: 'M01', title: 'foundation', requires: [] }, { id: 'M2', title: 'vertical', requires: ['M01'] }], capabilities, events });
const obs = (proofs = {}, extras = {}) => ({ commit, tasks: { 37: { state: 'closed', state_reason: 'completed' } },
  prs: { 39: { state: 'merged', number: 39 } }, proofs, ...extras });
test('closed task / merged PR alone contributes zero accepted capability', () => {
  const s = calculation(registry(), obs(), later);
  assert.equal(s.scopeProgress.percent, 0);
  assert.equal(s.stages[1].percent, null);
  assert.equal(s.operationalStatus, 'not_operational');
  assert.equal(s.stages[1].ready, false);
});
test('V03: failed / missing verification is not counted and data gaps are not normal progress', () => {
  const s = calculation(registry([accepted()]), obs({ 'ACCEPT-A': false }, { errors: { 'review:37': 'missing' } }), later);
  assert.equal(s.capabilities[0].state, 'evidence_unverified');
  assert.equal(s.scopeProgress.confirmedAccepted, 0);
  assert.equal(s.scopeProgress.percent, null);
  assert.equal(s.dataHealth, 'partial');
});
test('V04: task workflow changes do not change baseline scope or accepted count', () => {
  const data = registry([accepted()]);
  const a = calculation(data, obs({ 'ACCEPT-A': true }), later);
  const b = calculation(data, obs({ 'ACCEPT-A': true }, { tasks: { 37: { state: 'open' }, 1012: { state: 'open' } } }), later);
  assert.deepEqual(a.scopeProgress, b.scopeProgress);
});
test('V05: duplicate event replay is idempotent; conflicting same ID rejects the snapshot', () => {
  const one = accepted();
  assert.equal(validate(registry([one, { ...one }])).length, 1);
  assert.throws(() => validate(registry([one, { ...one, decisionComment: 1012 }])), /Conflicting replay/);
});
test('V06/V07: acceptance rolls up to module and stage, not into an unbaselined next stage', () => {
  const rows = [capability(), capability('CAP-B', ['CAP-A'])];
  const before = calculation(registry([], rows), obs(), later);
  assert.deepEqual(before.criticalPath, ['CAP-A', 'CAP-B']);
  const one = calculation(registry([accepted()], rows), obs({ 'ACCEPT-A': true }), later);
  assert.equal(one.modules.F01.percent, 50);
  assert.deepEqual(one.criticalPath, ['CAP-B']);
  const two = calculation(registry([accepted(), accepted('ACCEPT-B', 'CAP-B')], rows), obs({ 'ACCEPT-A': true, 'ACCEPT-B': true }, { stageProofs }), later);
  assert.equal(two.stages[0].ready, true);
  assert.equal(two.stages[1].ready, false);
  assert.deepEqual(two.stages[1].waitingFor, []);
});
test('V07: adding a prerequisite changes the critical path and invalidates downstream acceptance', () => {
  const rows = [
    capability('CAP-A'),
    { ...capability('CAP-B'), module: 'F02' },
  ];
  const proofs = obs({ 'ACCEPT-B': true }, { stageProofs });
  const initial = registry([accepted('ACCEPT-B', 'CAP-B')], rows);
  const changed = {
    ...initial, baselineId: 'WN-ENGINEERING-02',
    capabilities: [rows[0], { ...rows[1], requires: ['CAP-A'] }],
  };
  const before = calculation(initial, proofs, later);
  const after = calculation(changed, proofs, later);

  assert.deepEqual(before.criticalPath, ['CAP-A']);
  assert.equal(before.capabilities[1].state, 'accepted');
  assert.equal(before.stages[0].confirmedAccepted, 1);
  assert.deepEqual(after.criticalPath, ['CAP-A', 'CAP-B']);
  assert.deepEqual(after.capabilities[1].blockedBy, ['CAP-A']);
  assert.equal(after.capabilities[1].state, 'dependency_invalidated');
  assert.equal(after.stages[0].confirmedAccepted, 0);
  assert.equal(after.stages[0].ready, false);
});

test('V07: revoking a prerequisite reopens the full path and rolls back stage readiness', () => {
  const rows = [
    capability('CAP-A'),
    { ...capability('CAP-B', ['CAP-A']), stage: 'M2', module: 'F02' },
    { ...capability('CAP-C', ['CAP-B']), stage: 'M3', module: 'F03' },
  ];
  const data = registry([
    accepted(), accepted('ACCEPT-B', 'CAP-B'), accepted('ACCEPT-C', 'CAP-C'),
    { id: 'REVOKE-A', capability: 'CAP-A', type: 'revoked', at: later, issue: 37, decisionComment: 102 },
  ], rows);
  data.stages.push({ id: 'M3', title: 'domain', requires: ['M2'] });
  const proofs = obs({ 'ACCEPT-A': true, 'ACCEPT-B': true, 'ACCEPT-C': true, 'REVOKE-A': true }, { stageProofs });
  const before = calculation(data, proofs, at);
  const after = calculation(data, proofs, later);

  assert.deepEqual(before.criticalPath, []);
  assert.deepEqual(before.stages.map((s) => s.ready), [true, true, true]);
  assert.deepEqual(after.criticalPath, ['CAP-A', 'CAP-B', 'CAP-C']);
  assert.deepEqual(after.capabilities.map((c) => c.state), ['revoked', 'dependency_invalidated', 'dependency_invalidated']);
  assert.deepEqual(after.capabilities.map((c) => c.blockedBy), [[], ['CAP-A'], ['CAP-B']]);
  assert.deepEqual(after.stages.map((s) => s.ready), [false, false, false]);
  assert.deepEqual(after.stages.map((s) => s.waitingFor), [[], ['M01'], ['M2']]);
  assert.deepEqual(after.stages.map((s) => s.confirmedAccepted), [0, 0, 0]);
});
test('V08/V09: revocation removes accepted progress and is traceable without erasing history', () => {
  const all = registry([accepted(), { id: 'REVOKE-A', capability: 'CAP-A', type: 'revoked', at: later, issue: 37, decisionComment: 102 }]);
  const o = obs({ 'ACCEPT-A': true, 'REVOKE-A': true });
  const before = calculation(all, o, at), after = calculation(all, o, later);
  assert.equal(before.scopeProgress.percent, 100);
  assert.equal(after.scopeProgress.percent, 0);
  assert.deepEqual(after.recentEvents.map((e) => e.type), ['accepted', 'revoked']);
  assert.match(after.recentEvents[1].decisionUrl, /issuecomment-102/);
});
test('V12: unchanged differs from missing, stale, partial and a failed source read', () => {
  const good = calculation(registry(), obs(), later), now = Date.parse(later), expected = { now, commit };
  assert.equal(freshness(good, expected, good), 'unchanged');
  assert.equal(freshness(null, expected), 'missing');
  assert.equal(freshness(null, { ...expected, readError: true }), 'read_error');
  assert.equal(freshness(good, { ...expected, newerRunFailed: true }), 'stale');
  assert.equal(freshness(good, { ...expected, now: now + 15 * 3_600_000 }), 'stale');
  assert.equal(freshness(good, { ...expected, commit: head }), 'stale');
  assert.equal(freshness({ ...good, dataHealth: 'partial' }, expected), 'partial');
  assert.equal(freshness(good, expected, { ...good, baselineId: 'DIFFERENT' }), 'current_without_comparable_history');
});
test('cyclic capability graph fails before generation', () => {
  assert.throws(() => validate(registry([], [capability('CAP-A', ['CAP-B']), capability('CAP-B', ['CAP-A'])])), /Circular/);
});
test('legacy #37 is the only grandfathered comment-based acceptance; new comments fail closed', async () => {
  const event = {
    id: 'WN-M01-FOUNDATION-E46F538-ACCEPTED', capability: 'WN-M01-FOUNDATION',
    type: 'accepted', at: '2026-12-11T01:16:34Z', issue: 37, pr: 39,
    head: 'f31af53de9630ef269d9835ffbe4818265cd78eb',
    delivery: 'e46f538a5d4deaf75e4e4b37497abfa394e370fe',
    decisionComment: 7606282779, verificationComment: 7606274950,
  };
  const issueURL = 'https://api.github.com/repos/' + repository + '/issues/37';
  const record = (body) => ({ issue_url: issueURL, user: { login: 'owner' }, author_association: 'OWNER',
    created_at: event.at, updated_at: event.at, body });
  const data = new Map([
    ['/issues/37', { number: 37, state: 'closed' }],
    ['/pulls/39', { number: 39, merged: true, merge_commit_sha: event.delivery, base: { ref: 'main', repo: { full_name: repository } }, head: { sha: event.head } }],
    ['/issues/comments/7606282779', record('Engineering decision: accepted ' + event.capability + ' @ ' + event.delivery)],
    ['/issues/comments/7606274950', record('Engineering verification: PASS ' + event.head + '\nImplementation session: A\nIndependent verification session: B')],
    ['/compare/' + event.delivery + '...' + commit, { status: 'ahead' }],
    ['/commits/' + event.delivery + '/check-runs?check_name=windows&per_page=100', { check_runs: [{
      id: 149654600152, name: 'windows', status: 'completed', head_sha: event.delivery, conclusion: 'success', app: { id: 15368 },
      details_url: 'https://github.com/LordVenatagon/dsh-worknerve/actions/runs/48687673643/job/149654600152',
    }] }],
    ['/issues?state=all&sort=updated&direction=desc&per_page=40', []],
  ]);
  const source = async (x) => { if (!data.has(x)) throw Error('missing fixture'); return data.get(x); };
  const input = (e) => registry([e], [capability(e.capability)]);
  const original = await collect(input(event), source, commit, 'owner');
  assert.equal(original.proofs[event.id], true);
  assert.equal(calculation(input(event), original, later).stages[0].ready, false);
  const newEvent = { ...event, id: 'NEW-ACCEPTANCE' };
  const next = await collect(input(newEvent), source, commit, 'owner');
  assert.equal(next.proofs[newEvent.id], false);
  assert.equal(next.errors['evidence:' + newEvent.id], 'trusted_independent_proof_unavailable');
  const review = data.get('/issues/comments/7606274950');
  review.user.login = 'implementer';
  assert.equal((await collect(input(event), source, commit, 'owner')).proofs[event.id], false);
  review.user.login = 'owner';
  review.updated_at = later;
  assert.equal((await collect(input(event), source, commit, 'owner')).proofs[event.id], false);
  review.updated_at = event.at;
  const check = data.get('/commits/' + event.delivery + '/check-runs?check_name=windows&per_page=100').check_runs[0];
  check.name = 'other';
  assert.equal((await collect(input(event), source, commit, 'owner')).proofs[event.id], false);
});

test('#52: registered completion never implies formal exit; partial data cannot open readiness', () => {
  const data = registry([accepted()]);
  const history = calculation(data, obs({ 'ACCEPT-A': true }), later);
  assert.equal(history.stages[0].registeredScopeComplete, true);
  assert.equal(history.scopeProgress.confirmedAccepted, 1);
  assert.equal(history.stages[0].ready, false);
  const partial = calculation(data, obs({ 'ACCEPT-A': true }, {
    stageProofs, errors: { 'stage-evidence': 'source_unavailable' },
  }), later);
  assert.equal(partial.stages[0].ready, false);
  assert.equal(partial.stages[0].coverageVerified, false);
  assert.equal(partial.scopeProgress.percent, null);
});

test('#52: stages invalidate downstream totals even without explicit capability edges', () => {
  const next = { ...capability('CAP-B'), stage: 'M2', module: 'F02' };
  const data = registry([
    accepted(), accepted('ACCEPT-B', 'CAP-B'),
    { id: 'REVOKE-A', capability: 'CAP-A', type: 'revoked', at: later, issue: 37, decisionComment: 102 },
  ], [capability(), next]);
  const realProofs = obs({ 'ACCEPT-A': true, 'ACCEPT-B': true, 'REVOKE-A': true }, { stageProofs });
  const before = calculation(data, realProofs, at);
  const after = calculation(data, realProofs, later);
  assert.equal(before.stages[1].ready, true);
  assert.equal(after.capabilities[1].state, 'stage_dependency_invalidated');
  assert.deepEqual(after.capabilities[1].blockedBy, []);
  assert.deepEqual(after.capabilities[1].blockedByStages, ['M01']);
  assert.equal(after.modules.F02.confirmedAccepted, 0);
  assert.equal(after.scopeProgress.confirmedAccepted, 0);
});

test('#52: coverage and exit changes are observable even on an unchanged main SHA', () => {
  const data = registry([accepted()]);
  const old = calculation(data, obs({ 'ACCEPT-A': true }), later);
  const next = calculation(data, obs({ 'ACCEPT-A': true }, { stageProofs }), later);
  const expected = { now: Date.parse(later), commit };
  assert.equal(old.stages[0].ready, false);
  assert.equal(next.stages[0].ready, true);
  assert.equal(freshness(next, expected, old), 'changed');
  assert.equal(freshness(old, expected, next), 'changed');
  assert.equal(freshness(next, expected, next), 'unchanged');
});
