import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const repository = 'LordVenatagon/dsh-worknerve';
const root = 'https://github.com/' + repository;
const sha = /^[a-f0-9]{40}$/;
const key = /^[A-Z][A-Z0-9-]{1,79}$/;
const instant = (value) => typeof value === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(value)
  && Number.isFinite(Date.parse(value));
const positive = (v) => Number.isSafeInteger(v) && v > 0;
const fail = (m) => { throw new Error(m); };

// Grandfather only the recorded #37 event, not the old comment-text protocol.
// Its accepted count is historical registered-scope evidence, never a stage-exit proof.
const legacyAcceptance = Object.freeze({
  id: 'WN-M01-FOUNDATION-E46F538-ACCEPTED', capability: 'WN-M01-FOUNDATION',
  type: 'accepted', at: '2026-12-11T01:16:34Z', issue: 37, pr: 39,
  head: 'f31af53de9630ef269d9835ffbe4818265cd78eb',
  delivery: 'e46f538a5d4deaf75e4e4b37497abfa394e370fe',
  decisionComment: 7606282779, verificationComment: 7606274950,
});
const isLegacyAcceptance = (event) => Object.entries(legacyAcceptance).every(([k, v]) => event[k] === v);
const unedited = (comment) => instant(comment?.created_at) && comment.updated_at === comment.created_at;

export function validate(registry) {
  if (registry?.schemaVersion !== 1 || !key.test(registry.baselineId) || !Array.isArray(registry.stages)
    || !Array.isArray(registry.capabilities) || !Array.isArray(registry.events)) fail('Invalid capability registry');
  const byId = new Map(registry.capabilities.map((c) => [c.id, c]));
  const stages = new Map(registry.stages.map((s) => [s.id, s]));
  if (byId.size !== registry.capabilities.length || stages.size !== registry.stages.length) fail('Duplicate IDs');
  for (const s of registry.stages) if (!key.test(s.id) || !Array.isArray(s.requires)
    || s.requires.some((d) => !stages.has(d))) fail('Invalid stage: ' + s.id);
  for (const c of registry.capabilities) if (!key.test(c.id) || !stages.has(c.stage) || !/^[FKBXV]\d\d$/.test(c.module)
    || !positive(c.issue) || !Array.isArray(c.prs) || !c.prs.every(positive) || !Array.isArray(c.requires)
    || c.requires.some((d) => !byId.has(d))) fail('Invalid capability: ' + c.id);
  function visit(id, entries, visiting, done) {
    if (visiting.has(id)) fail('Circular dependency: ' + id);
    if (done.has(id)) return;
    visiting.add(id);
    for (const d of entries.get(id).requires) visit(d, entries, visiting, done);
    visiting.delete(id); done.add(id);
  }
  for (const entries of [stages, byId]) {
    const done = new Set();
    for (const id of entries.keys()) visit(id, entries, new Set(), done);
  }
  const eventKeys = new Map();
  for (const e of registry.events) {
    const s = JSON.stringify(e);
    if (eventKeys.has(e.id)) {
      if (eventKeys.get(e.id) !== s) fail('Conflicting replay: ' + e.id);
      continue;
    }
    if (!key.test(e.id) || !byId.has(e.capability) || !['accepted', 'revoked'].includes(e.type)
      || !instant(e.at) || !positive(e.issue) || !positive(e.decisionComment)) fail('Invalid event: ' + e.id);
    if (e.issue !== byId.get(e.capability).issue) fail('Wrong task evidence');
    if (e.type === 'accepted' && (!positive(e.pr) || !byId.get(e.capability).prs.includes(e.pr)
      || !sha.test(e.head) || !sha.test(e.delivery)
      || !positive(e.verificationComment) || e.verificationComment === e.decisionComment)) fail('Incomplete acceptance evidence');
    eventKeys.set(e.id, s);
  }
  return [...eventKeys.values()].map(JSON.parse).sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id));
}

export function calculation(registry, observed, generatedAt) {
  if (!instant(generatedAt) || !sha.test(observed?.commit)) fail('Invalid snapshot provenance');
  const history = validate(registry).filter((e) => Date.parse(e.at) <= Date.parse(generatedAt));
  const latest = new Map(history.map((e) => [e.capability, e]));
  const failures = Object.entries(observed.errors ?? {}).map(([source, type]) => ({ source, type }));
  const rows = registry.capabilities.map((c) => {
    const event = latest.get(c.id);
    const task = observed.tasks?.[c.issue];
    const prs = c.prs.map((n) => observed.prs?.[n] ?? { number: n, state: 'unknown' });
    const proof = event ? observed.proofs?.[event.id] : undefined;
    const state = event?.type === 'revoked' ? proof === true ? 'revoked' : 'evidence_unverified'
      : event?.type === 'accepted' ? proof === true ? 'accepted' : 'evidence_unverified'
      : 'not_accepted';
    return { id: c.id, title: c.title, module: c.module, stage: c.stage, requires: c.requires,
      issue: c.issue, issueUrl: root + '/issues/' + c.issue, issueState: task?.state ?? 'unknown',
      issueReason: task?.state_reason ?? null, milestone: task?.milestone?.title ?? null,
      prs, state, event: event?.id ?? null };
  });
  const byId = new Map(rows.map((c) => [c.id, c]));
  const stageSpecs = new Map(registry.stages.map((s) => [s.id, s]));
  const stageRows = new Map(registry.stages.map((s) => [s.id, rows.filter((c) => c.stage === s.id)]));
  const registeredComplete = (id) => stageRows.get(id).length > 0 &&
    stageRows.get(id).every((c) => c.state === 'accepted');
  // Only consume verified evidence from the collector, never a registry declaration or an Issue label.
  // Until a trusted collector supplies both proofs, a stage has not formally exited.
  const ready = (id) => failures.length === 0 && registeredComplete(id) &&
    observed.stageProofs?.[id]?.coverage === true && observed.stageProofs?.[id]?.exit === true &&
    stageSpecs.get(id).requires.every(ready);
  let changed;
  do {
    changed = false;
    for (const c of rows) {
      if (c.state !== 'accepted') continue;
      if (c.requires.some((id) => byId.get(id).state !== 'accepted')) {
        c.state = 'dependency_invalidated'; changed = true;
      } else if (stageSpecs.get(c.stage).requires.some((id) => !ready(id))) {
        c.state = 'stage_dependency_invalidated'; changed = true;
      }
    }
  } while (changed);
  for (const c of rows) {
    c.blockedBy = c.requires.filter((id) => byId.get(id).state !== 'accepted');
    c.blockedByStages = stageSpecs.get(c.stage).requires.filter((id) => !ready(id));
  }
  const group = (rows) => ({
    scope: rows.length,
    confirmedAccepted: rows.filter((c) => c.state === 'accepted').length,
    percent: rows.length && failures.length === 0 && !rows.some((c) => c.state === 'evidence_unverified')
      ? Math.round(rows.filter((c) => c.state === 'accepted').length * 1000 / rows.length) / 10 : null,
  });
  const stages = registry.stages.map((s) => ({
    id: s.id, title: s.title, requires: s.requires, ...group(stageRows.get(s.id)),
    registeredScopeComplete: registeredComplete(s.id),
    coverageVerified: failures.length === 0 && observed.stageProofs?.[s.id]?.coverage === true,
    exitVerified: failures.length === 0 && observed.stageProofs?.[s.id]?.exit === true,
    ready: ready(s.id), waitingFor: s.requires.filter((id) => !ready(id)),
  }));
  const paths = (c) => !c.blockedBy.length ? [c.id] : [...c.blockedBy.map((d) => paths(byId.get(d)))
    .sort((a, b) => b.length - a.length || a.join().localeCompare(b.join()))[0], c.id];
  const criticalPath = rows.filter((c) => c.state !== 'accepted').map(paths)
    .sort((a, b) => b.length - a.length || a.join().localeCompare(b.join()))[0] ?? [];
  return {
    schemaVersion: 1, repository, generatedAt, authorityCommit: observed.commit, baselineId: registry.baselineId,
    operationalStatus: 'not_operational', // Change only through independent, maintainer-approved Operational acceptance.
    dataHealth: failures.length ? 'partial' : rows.length ? 'current' : 'missing',
    completeness: 'baselined-scope-only', failures, stages, capabilities: rows,
    modules: Object.fromEntries([...new Set(rows.map((r) => r.module))].sort()
      .map((m) => [m, group(rows.filter((r) => r.module === m))])),
    scopeProgress: group(rows), criticalPath, criticalPathBasis: 'longest documented unresolved capability dependency chain, not time estimate',
    recentWork: observed.recentWork ?? [],
    recentWorkIsNotCapabilityProgress: true,
    recentEvents: history.slice(-20).map((e) => ({ ...e,
      decisionUrl: root + '/issues/' + e.issue + '#issuecomment-' + e.decisionComment,
      verificationUrl: e.verificationComment ? root + '/issues/' + e.issue + '#issuecomment-' + e.verificationComment : null })),
    historySource: 'Immutable workflow artifacts and protected-branch registry history; see SELF-HOSTING',
  };
}

export function freshness(snapshot, expected, previous) {
  if (expected?.readError) return 'read_error';
  if (!snapshot || !instant(snapshot.generatedAt) || !sha.test(snapshot.authorityCommit)) return 'missing';
  if (snapshot.dataHealth !== 'current') return 'partial';
  if (expected.newerRunFailed || expected.commit !== snapshot.authorityCommit
    || expected.now - Date.parse(snapshot.generatedAt) > 14 * 3_600_000
    || expected.now + 120_000 < Date.parse(snapshot.generatedAt)) return 'stale';
  if (!previous || previous.baselineId !== snapshot.baselineId) return 'current_without_comparable_history';
  const engineering = (o) => JSON.stringify([
    o.stages?.map((s) => [s.id, s.requires, s.scope, s.confirmedAccepted, s.percent,
      s.registeredScopeComplete, s.coverageVerified, s.exitVerified, s.ready, s.waitingFor]),
    o.capabilities.map((c) => [c.id, c.state, c.issueState, c.blockedBy, c.blockedByStages]),
    o.criticalPath, o.recentWork.map((t) => [t.issue, t.state, t.reason, t.milestone]),
  ]);
  return engineering(previous) === engineering(snapshot) ? 'unchanged' : 'changed';
}

export async function collect(registry, fetcher, commit, owner) {
  const observed = { commit, tasks: {}, prs: {}, proofs: {}, errors: {} };
  const read = async (kind, id, endpoint) => {
    try { return await fetcher(endpoint); }
    catch (e) { observed.errors[kind + ':' + id] = e?.status === 404 ? 'missing' : 'read_error'; return null; }
  };
  for (const id of new Set(registry.capabilities.map((c) => c.issue))) {
    const task = await read('issue', id, '/issues/' + id);
    if (task?.number !== id || task?.pull_request) { observed.errors['issue:' + id] ??= 'invalid'; continue; }
    observed.tasks[id] = task;
  }
  const full = new Map();
  for (const n of new Set(registry.capabilities.flatMap((c) => c.prs))) {
    const p = await read('pr', n, '/pulls/' + n);
    if (p?.number !== n || p.base?.repo?.full_name !== repository) { observed.errors['pr:' + n] ??= 'invalid'; continue; }
    full.set(n, p);
    observed.prs[n] = { number: n, url: root + '/pull/' + n, state: p.merged ? 'merged' : p.draft ? 'draft' : p.state,
      head: p.head.sha, base: p.base.ref, mergedAt: p.merged_at, mergeCommit: p.merged ? p.merge_commit_sha : null };
  }
  const latest = new Map(validate(registry).filter((e) => Date.parse(e.at) <= Date.now()).map((e) => [e.capability, e]));
  for (const e of latest.values()) {
    const issueURL = 'https://api.github.com/repos/' + repository + '/issues/' + e.issue;
    const decision = await read('decision', e.id, '/issues/comments/' + e.decisionComment);
    const owns = decision?.issue_url === issueURL && decision.user?.login === owner && decision.author_association === 'OWNER'
      && unedited(decision) && Date.parse(decision.created_at) <= Date.parse(e.at)
      && decision.body?.split(/\r?\n/).some((line) => line.trim() === 'Engineering decision: ' + e.type + ' ' + e.capability
        + (e.type === 'accepted' ? ' @ ' + e.delivery : ''));
    if (e.type === 'revoked') {
      observed.proofs[e.id] = !!owns;
      if (!owns) observed.errors['evidence:' + e.id] ??= 'invalid_or_inconsistent';
      continue;
    }
    // No new acceptance can be established by mutable Issue comments and self-reported sessions.
    // The trusted independent issuer/immutable-proof collector is not deployed yet (#52/#44).
    if (!isLegacyAcceptance(e)) {
      observed.proofs[e.id] = false;
      observed.errors['evidence:' + e.id] = 'trusted_independent_proof_unavailable';
      continue;
    }
    const p = full.get(e.pr);
    const [review, ancestor, checks] = await Promise.all([
      read('independent-review', e.id, '/issues/comments/' + e.verificationComment),
      read('ancestry', e.id, '/compare/' + e.delivery + '...' + commit),
      read('delivery-ci', e.id, '/commits/' + e.delivery + '/check-runs?check_name=windows&per_page=100'),
    ]);
    const reviewLines = review?.body?.split(/\r?\n/) ?? [];
    const session = (prefix) => reviewLines.find((line) => line.startsWith(prefix))?.slice(prefix.length).trim();
    const implementedBy = session('Implementation session: ');
    const verifiedBy = session('Independent verification session: ');
    observed.proofs[e.id] = !!(p?.merged && p.base.ref === 'main' && p.merge_commit_sha === e.delivery && p.head.sha === e.head
      && owns && review?.issue_url === issueURL && review.user?.login === owner
      && review.author_association === 'OWNER' && unedited(review)
      && Date.parse(review.created_at) <= Date.parse(decision.created_at)
      && reviewLines.some((line) => line.trim() === 'Engineering verification: PASS ' + e.head)
      && implementedBy && verifiedBy && implementedBy !== verifiedBy
      && ['ahead', 'identical'].includes(ancestor?.status)
      && checks?.check_runs?.some((c) => c.id === 149654600152 && c.name === 'windows' && c.status === 'completed'
        && c.head_sha === e.delivery && c.conclusion === 'success' && c.app?.id === 15368
        && c.details_url === 'https://github.com/LordVenatagon/dsh-worknerve/actions/runs/48687673643/job/149654600152'));
    if (!observed.proofs[e.id]) observed.errors['evidence:' + e.id] ??= 'invalid_or_inconsistent';
  }
  const recentIssues = await read('recent-issues', 'repo', '/issues?state=all&sort=updated&direction=desc&per_page=40');
  if (Array.isArray(recentIssues)) {
    const cutoff = Date.now() - 14 * 86_400_000;
    observed.recentWork = recentIssues.filter((i) => !i.pull_request && positive(i.number) && Date.parse(i.updated_at) >= cutoff)
      .map((i) => ({ issue: i.number, url: root + '/issues/' + i.number, title: i.title, state: i.state,
        reason: i.state_reason ?? null, milestone: i.milestone?.title ?? null, updatedAt: i.updated_at }));
  } else { observed.errors['recent-issues:repo'] ??= 'invalid'; }
  return observed;
}

async function main() {
  const checkout = process.env.ENGINEERING_BASE_SHA;
  const token = process.env.GH_TOKEN;
  const out = process.argv[2] ?? 'engineering-snapshot.json';
  const registry = JSON.parse(readFileSync(new URL('../docs/architecture/engineering-control.json', import.meta.url), 'utf8'));
  validate(registry);
  if (!sha.test(checkout)) fail('ENGINEERING_BASE_SHA required from trusted checkout');
  if (process.env.GITHUB_REPOSITORY && process.env.GITHUB_REPOSITORY !== repository) fail('Wrong repository');
  const fetcher = async (path) => {
    const r = await fetch('https://api.github.com/repos/' + repository + path, { redirect: 'error', signal: AbortSignal.timeout(12_000),
      headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'WorkNerve-engineering-status',
        ...(token ? { Authorization: 'Bearer ' + token } : {}) } });
    if (!r.ok) throw Object.assign(new Error('GitHub source unavailable'), { status: r.status });
    return r.json();
  };
  const repo = await fetcher('');
  if (repo.full_name !== repository || repo.default_branch !== 'main') fail('Expected authoritative repository/main');
  const facts = await collect(registry, fetcher, checkout, repo.owner.login);
  try { if ((await fetcher('/branches/main')).commit.sha !== checkout) facts.errors.main = 'advanced_during_generation'; }
  catch { facts.errors.main = 'read_error'; }
  const snapshot = calculation(registry, facts, new Date().toISOString());
  writeFileSync(out, JSON.stringify(snapshot, null, 2) + '\n');
  console.log('ENGINEERING_SNAPSHOT ' + JSON.stringify(snapshot));
  // Keep the incomplete snapshot for diagnosis without making a failed read look successful.
  if (snapshot.dataHealth !== 'current') process.exitCode = 2;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error('Engineering snapshot unavailable: ' + e.message); process.exitCode = 1; });
}
