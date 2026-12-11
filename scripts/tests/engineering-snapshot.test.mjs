import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generateKeyPairSync, sign, createHash } from 'node:crypto';
import { calculation, freshness, validate, collect, repository, evidenceBytes, evidenceDigest, scopeCapabilityDigest, stageAuthorityPaths, stageSourceFloor, coversSourceFloor, sourceInventoryMatches } from '../engineering-snapshot.mjs';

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

test('#52: signed independent scope and acceptance are required, exact and revocable', async () => {
  const pair = () => generateKeyPairSync('ed25519');
  const verifier = pair(), maintainer = pair(), outsider = pair();
  const pub = (p) => p.publicKey.export({ type: 'spki', format: 'pem' }).toString();
  const trust = { policyRevision: 'P1', workflowBlobs: ['d'.repeat(40)], keys: [
    { id: 'V1', principal: 'verifier-host', role: 'verifier', publicKey: pub(verifier) },
    { id: 'O1', principal: 'owner', role: 'maintainer', publicKey: pub(maintainer) },
  ] };
  const signedAt = '2026-12-10T12:00:00Z';
  const envelope = (kind, value, who = verifier, keyId = 'V1') => {
    const payload = { kind, repository, policyRevision: trust.policyRevision, signedAt, ...value };
    return { keyId, payload, signature: sign(null, evidenceBytes(payload), who.privateKey).toString('base64') };
  };
  const textHash = (v) => createHash('sha256').update(v, 'utf8').digest('hex');
  const event = { ...accepted(), authorizationRevision: 'AUTH-1', attempt: 'ATTEMPT-1' }, data = registry([event]);
  data.trust = trust;
  const issueURL = 'https://api.github.com/repos/' + repository + '/issues/37';
  const task = 'approved task', report = 'independent report with test evidence';
  const decision = 'Engineering decision: accepted CAP-A @ ' + delivery;
  const files = new Map(stageAuthorityPaths.map((path) => [path, readFileSync(new URL('../../' + path, import.meta.url))]));
  const auth = stageAuthorityPaths.map((path) => {
    const bytes = files.get(path);
    return { path, blob: createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex') };
  });
  const base = 'f'.repeat(40);
  const p = {
    event: { ...event }, baselineId: data.baselineId, result: 'pass', authorizationRevision: 'AUTH-1',
    attempt: 'ATTEMPT-1', implementer: 'builder', base, taskSha256: textHash(task), reportSha256: textHash(report),
    decisionSha256: textHash(decision), requirements: ['REQ-0', 'REQ-1'], runId: 90, jobId: 91, runAttempt: 1,
    workflowBlob: trust.workflowBlobs[0], authority: auth,
  };
  const reqs = [{ id: 'REQ-0', phase: 'M0', disposition: 'required', anchor: 'J04 baseline', path: auth[1].path },
    { id: 'REQ-1', phase: 'M1', disposition: 'required', anchor: 'J04 required result', path: auth[1].path },
    { id: 'REQ-2', phase: 'M1', disposition: 'deferred', anchor: 'J04 later work', path: auth[1].path }];
  const mappings = [
    { id: 'REQ-0', disposition: 'required', owner: 'foundation', acceptance: 'baseline oracle', capability: 'CAP-A', issue: 37 },
    { id: 'REQ-1', disposition: 'required', owner: 'foundation', acceptance: 'independent test', capability: 'CAP-A', issue: 37 },
    { id: 'REQ-2', disposition: 'deferred', owner: 'domain', acceptance: 'later test', reason: 'later scope', target: 'M3', trigger: 'domain admission' },
  ];
  for (const {conditional, ...r} of stageSourceFloor('M01')) {
    reqs.push({ ...r, disposition: 'required' });
    mappings.push({ id: r.id, disposition: 'required', owner: 'foundation', acceptance: 'independent evidence of ' + r.anchor, capability: 'CAP-A', issue: 37 });
  }
  p.requirements = reqs.filter((r) => r.disposition === 'required').map((r) => r.id);
  p.requirementDigests = Object.fromEntries(reqs.filter((r) => r.disposition === 'required')
    .map((r) => [r.id, evidenceDigest({ requirement: r, mapping: mappings.find((m) => m.id === r.id) })]));
  event.proof = envelope('capability-verification', p);
  const scope = envelope('stage-scope', { stage: 'M01', baselineId: data.baselineId,
    stageDigest: evidenceDigest(data.stages[0]), capabilitiesDigest: scopeCapabilityDigest(data.capabilities), authority: auth, requirements: reqs });
  const scopeDecision = envelope('stage-scope-decision', { subjectDigest: evidenceDigest({ scope: scope.payload, mappings }) }, maintainer, 'O1');
  const exit = envelope('stage-exit', { signedAt: at, stage: 'M01', baselineId: data.baselineId, delivery,
    phaseResults: { M0: { result: 'pass', evidence: 'baseline report' }, M1: { result: 'pass', evidence: 'foundation report' } },
    scopeDigest: evidenceDigest({ scope: scope.payload, mappings }),
    events: [{ id: event.id, digest: evidenceDigest(event.proof.payload) }],
    md: Object.fromEntries(Array.from({ length: 7 }, (_, i) => ['MD-0' + (i + 1), { result: 'pass', evidence: 'report' }])) });
  const exitDecision = envelope('stage-exit-decision', { signedAt: at, subjectDigest: evidenceDigest(exit.payload) }, maintainer, 'O1');
  data.stageEvidence = { M01: { scope, mappings, scopeDecision, exit, exitDecision } };
  const comment = (body, login = 'owner') => ({ issue_url: issueURL, user: { login }, author_association: 'OWNER',
    created_at: signedAt, updated_at: signedAt, body });
  const checkURL = 'https://api.github.com/repos/' + repository + '/check-runs/92';
  const facts = new Map([
    ['/issues/37', { number: 37, state: 'closed', body: task }],
    ['/pulls/39', { number: 39, merged: true, user: { login: 'builder' }, merge_commit_sha: delivery,
      base: { ref: 'main', repo: { full_name: repository } }, head: { sha: head } }],
    ['/issues/comments/100', comment(decision)],
    ['/issues/comments/101', comment(report, 'verifier-host')],
    ['/compare/' + delivery + '...' + commit, { status: 'ahead' }],
    ['/compare/' + delivery + '...' + delivery, { status: 'identical' }],
    ['/commits/' + delivery, { sha: delivery, parents: [{ sha: base }] }],
    ['/actions/runs/90', { id: 90, repository: { full_name: repository }, path: '.github/workflows/foundation.yml',
      event: 'push', head_branch: 'main', head_sha: delivery, run_attempt: 1, status: 'completed', conclusion: 'success' }],
    ['/actions/jobs/91', { id: 91, run_id: 90, run_attempt: 1, head_sha: delivery, name: 'windows', status: 'completed', conclusion: 'success', check_run_url: checkURL, steps: ['Run pnpm install --frozen-lockfile', 'Run pnpm check:deps', 'Run pnpm typecheck', 'Run pnpm build --skip-nx-cache', 'Run pnpm test', 'Run node tests/harness/main.mjs'].map((name) => ({ name, status: 'completed', conclusion: 'success' })) }],
    ['/commits/' + delivery + '/check-runs?check_name=windows&per_page=100', { check_runs: [
      { id: 92, name: 'windows', status: 'completed', conclusion: 'success', head_sha: delivery, app: { id: 15368 } }] }],
    ['/contents/.github/workflows/foundation.yml?ref=' + delivery, { type: 'file', sha: trust.workflowBlobs[0] }],
    ...auth.map((r) => ['/contents/' + r.path + '?ref=' + commit, { type: 'file', path: r.path, sha: r.blob, encoding: 'base64', content: files.get(r.path).toString('base64') }]),
    ['/issues?state=all&sort=updated&direction=desc&per_page=40', []],
  ]);
  const source = async (x) => { if (!facts.has(x)) throw Error('missing fixture ' + x); return facts.get(x); };
  const snapshot = async (input = data) => calculation(input, await collect(input, source, commit, 'owner'), later);
  const good = await snapshot();
  assert.equal(good.capabilities[0].state, 'accepted');
  assert.equal(good.stages[0].ready, true);
  // A missing mapping cannot pass even with all registered capabilities accepted.
  const missing = structuredClone(data);
  missing.stageEvidence.M01.mappings.splice(1, 1);
  const incomplete = await snapshot(missing);
  assert.equal(incomplete.stages[0].registeredScopeComplete, true);
  assert.equal(incomplete.stages[0].ready, false);
  const missingDeferral = structuredClone(data);
  missingDeferral.stageEvidence.M01.mappings.pop();
  assert.equal((await snapshot(missingDeferral)).stages[0].ready, false);
  // Re-sign the incomplete scope AND its approval: valid signatures alone must not
  // permit omitting a source or mandatory floor row.
  const resignScope = (input, mutate) => {
    const rec = input.stageEvidence.M01;
    const scopePayload = structuredClone(rec.scope.payload);
    mutate(scopePayload, rec.mappings);
    rec.scope = envelope('stage-scope', scopePayload);
    rec.scopeDecision = envelope('stage-scope-decision', { subjectDigest: evidenceDigest({ scope: scopePayload, mappings: rec.mappings }) }, maintainer, 'O1');
    const exitPayload = { ...rec.exit.payload, scopeDigest: evidenceDigest({ scope: scopePayload, mappings: rec.mappings }) };
    rec.exit = envelope('stage-exit', exitPayload);
    rec.exitDecision = envelope('stage-exit-decision', { signedAt: at, subjectDigest: evidenceDigest(exitPayload) }, maintainer, 'O1');
    return input;
  };
  const absentFamily = resignScope(structuredClone(data), (s) => {
    s.authority = s.authority.filter((a) => a.path !== 'docs/PERCEPTION-ARCHITECTURE.md');
  });
  assert.equal((await snapshot(absentFamily)).stages[0].coverageVerified, false);
  const codecId = 'docs/architecture/software/STRUCTURE.md#data contract';
  const absentCodec = resignScope(structuredClone(data), (s, m) => {
    s.requirements = s.requirements.filter((r) => r.id !== codecId);
    m.splice(m.findIndex((r) => r.id === codecId), 1);
  });
  assert.equal((await snapshot(absentCodec)).stages[0].coverageVerified, false);
  const deferCodec = resignScope(structuredClone(data), (s, m) => {
    s.requirements.find((r) => r.id === codecId).disposition = 'deferred';
    Object.assign(m.find((r) => r.id === codecId), { disposition: 'deferred', reason: 'later', target: 'M3', trigger: 'later' });
  });
  assert.equal((await snapshot(deferCodec)).stages[0].coverageVerified, false);
  const replacedExpected = resignScope(structuredClone(data), (s, m) => {
    m.find((r) => r.id === codecId).acceptance = 'different acceptance oracle';
  });
  const rechecked = await snapshot(replacedExpected);
  // The old signed capability proof must not be reusable for changed requirements.
  assert.equal(rechecked.stages[0].ready, false);
  const newPR = structuredClone(data);
  newPR.capabilities[0].prs.push(40);
  facts.set('/pulls/40', { number: 40, state: 'open', draft: true, head: { sha: head },
    base: { ref: 'main', repo: { full_name: repository } } });
  assert.equal((await snapshot(newPR)).stages[0].ready, true);
  facts.delete('/pulls/40');
  const replay = structuredClone(data);
  replay.events[0].at = later;
  assert.equal((await snapshot(replay)).capabilities[0].state, 'evidence_unverified');
  const wrongIssuer = structuredClone(data);
  wrongIssuer.events[0].proof = envelope('capability-verification', p, outsider);
  assert.equal((await snapshot(wrongIssuer)).capabilities[0].state, 'evidence_unverified');
  const samePrincipal = structuredClone(data);
  samePrincipal.trust.keys[0].principal = 'builder';
  assert.equal((await snapshot(samePrincipal)).capabilities[0].state, 'evidence_unverified');
  const changedMapping = structuredClone(data);
  changedMapping.stageEvidence.M01.mappings[0].acceptance = 'weakened';
  assert.equal((await snapshot(changedMapping)).stages[0].ready, false);
  const noExit = structuredClone(data);
  delete noExit.stageEvidence.M01.exitDecision;
  assert.equal((await snapshot(noExit)).stages[0].ready, false);
  const missingM0 = structuredClone(data);
  const x = structuredClone(exit.payload); delete x.phaseResults.M0;
  missingM0.stageEvidence.M01.exit = envelope('stage-exit', x);
  missingM0.stageEvidence.M01.exitDecision = envelope('stage-exit-decision', { signedAt: at, subjectDigest: evidenceDigest(x) }, maintainer, 'O1');
  assert.equal((await snapshot(missingM0)).stages[0].ready, false);
  const changedBasis = structuredClone(data);
  changedBasis.baselineId = 'WN-ENGINEERING-99';
  assert.equal((await snapshot(changedBasis)).stages[0].ready, false);
  facts.get('/issues/comments/101').body += ' edited';
  assert.equal((await snapshot()).capabilities[0].state, 'evidence_unverified');
  facts.get('/issues/comments/101').body = report;
  const job = facts.get('/actions/jobs/91');
  job.steps[4].conclusion = 'skipped';
  assert.equal((await snapshot()).capabilities[0].state, 'evidence_unverified');
  job.steps[4].conclusion = 'success';
  facts.get('/actions/runs/90').path = '.github/workflows/other.yml';
  assert.equal((await snapshot()).capabilities[0].state, 'evidence_unverified');
  facts.get('/actions/runs/90').path = '.github/workflows/foundation.yml';
  facts.get('/contents/' + auth[1].path + '?ref=' + commit).sha = '9'.repeat(40);
  assert.equal((await snapshot()).stages[0].ready, false);
});

test('#52 source floor: complete known families, phase and mandatory/conditional distinction', () => {
  const floor = stageSourceFloor('M3');
  const counts = Object.fromEntries(['docs/adapter/T02-ACCEPTANCE-MATRIX.md', 'docs/PERCEPTION-ARCHITECTURE.md',
    'docs/BUSINESS-CONTEXT.md','docs/INTEGRATION-LIFECYCLE.md','docs/INTELLIGENT-EVOLUTION.md'].map((path) =>
    [path, floor.filter((r) => r.path === path).length]));
  assert.deepEqual(Object.values(counts), [106,90,63,38,8]);
  assert.equal(stageSourceFloor('M01').filter((r) => r.path.endsWith('STRUCTURE.md')).length, 24);
  const rows = floor.map(({conditional, ...r}) => ({ ...r, disposition: conditional ? 'deferred' : 'required' }));
  assert.equal(coversSourceFloor('M3', rows), true);
  assert.equal(coversSourceFloor('M3', rows.filter((r) => r.path !== 'docs/PERCEPTION-ARCHITECTURE.md')), false);
  const map = rows.find((r) => r.anchor === 'MAP-19');
  assert.equal(coversSourceFloor('M3', rows.filter((r) => r.id !== map.id)), false);
  assert.equal(coversSourceFloor('M3', rows.map((r) => r.id === map.id ? {...r, disposition:'deferred'} : r)), false);
  assert.equal(coversSourceFloor('M3', rows.map((r) => r.id === map.id ? {...r, resultKind:'real-validation'} : r)), false);
  assert.equal(coversSourceFloor('M3', rows.map((r) => r.id === map.id ? {...r, phase:'M4'} : r)), false);
  assert.equal(stageSourceFloor('M4').find((r) => r.anchor === 'FR-12').resultKind, 'release-boundary');
  assert.equal(stageSourceFloor('M01').find((r) => r.anchor === 'future capability').resultKind, 'disposition');
  assert.equal(stageAuthorityPaths.includes('reference/S1-RC02-05/schemas/protocol.json'), true);
  assert.equal(new Set(stageAuthorityPaths).size, stageAuthorityPaths.length);
});

test('#52 source inventory: known families match the checked-out owner documents, additions/removals fail closed', () => {
  const paths = [...new Set(['M01','M2','M3','M4'].flatMap(stageSourceFloor).map((r) => r.path))];
  for (const path of paths) {
    const text = readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
    assert.equal(sourceInventoryMatches(path, text), true, path);
  }
  const path = 'docs/adapter/T02-ACCEPTANCE-MATRIX.md';
  const text = readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
  assert.equal(sourceInventoryMatches(path, text + '\n| MAP-21 | Added source case |\n'), false);
  assert.equal(sourceInventoryMatches(path, text.replace(/^\|\s*SDK-03\s*\|.*$/gm, '')), false);
  const p = 'docs/PERCEPTION-ARCHITECTURE.md';
  const source = readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
  assert.equal(sourceInventoryMatches(p, source + '\n| P08-01 | New source family |\n'), false);
});
