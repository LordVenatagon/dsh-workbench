import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, createPublicKey, verify } from 'node:crypto';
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

// The registry on protected main pins verifier/maintainer public keys. Keys must be
// provisioned and independently approved outside this code; a candidate cannot enroll itself.
const digestPattern = /^[a-f0-9]{64}$/;
const nonempty = (v) => typeof v === 'string' && v.trim().length > 0;
const unique = (a) => new Set(a).size === a.length;
const equalSet = (a, b) => a.length === b.length && unique(a) && unique(b) && a.every((x) => b.includes(x));
function canonical(v) {
  if (Array.isArray(v)) return '[' + v.map(canonical).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + canonical(v[k])).join(',') + '}';
  const result = JSON.stringify(v);
  if (result === undefined) fail('Invalid signed value');
  return result;
}
export const evidenceDigest = (value) => createHash('sha256').update(canonical(value)).digest('hex');
export const evidenceBytes = (value) => Buffer.from(canonical(value), 'utf8');
// PR references are delivery history, not stage scope. Ordinary new PRs do not require
// the stage planner/maintainer to reapprove the same requirements.
export const scopeCapabilityDigest = (caps) => evidenceDigest(caps.map(({ id, title, stage, module, issue, requires }) =>
  ({ id, title, stage, module, issue, requires: [...requires].sort() })).sort((a, b) => a.id.localeCompare(b.id)));
const textDigest = (value) => createHash('sha256').update(value, 'utf8').digest('hex');
function trustedKeys(trust) {
  if (!nonempty(trust?.policyRevision) || !Array.isArray(trust.keys) || !trust.keys.length) return null;
  try {
    const entries = trust.keys.map((k) => {
      if (!nonempty(k.id) || !nonempty(k.principal) || !['verifier', 'maintainer'].includes(k.role)
        || typeof k.publicKey !== 'string') fail('Invalid trust key');
      const publicKey = createPublicKey(k.publicKey);
      if (publicKey.asymmetricKeyType !== 'ed25519') fail('Invalid trust algorithm');
      return { ...k, publicKey, fingerprint: publicKey.export({ format: 'der', type: 'spki' }).toString('base64') };
    });
    if (!unique(entries.map((k) => k.id)) || !unique(entries.map((k) => k.fingerprint))) return null;
    if (entries.some((a) => entries.some((b) => a.role !== b.role && a.principal === b.principal))) return null;
    return new Map(entries.map((k) => [k.id, k]));
  } catch { return null; }
}
function signed(envelope, trust, role, kind, now) {
  try {
    const signer = trustedKeys(trust)?.get(envelope?.keyId);
    const p = envelope?.payload;
    if (!signer || signer.role !== role || p?.kind !== kind || p.repository !== repository
      || p.policyRevision !== trust.policyRevision || !instant(p.signedAt) || Date.parse(p.signedAt) > now
      || typeof envelope.signature !== 'string' || !/^[A-Za-z0-9+/]{86}==$/.test(envelope.signature)
      || !verify(null, evidenceBytes(p), signer.publicKey, Buffer.from(envelope.signature, 'base64'))) return null;
    return { p, principal: signer.principal };
  } catch { return null; }
}
// Explicit minimum references derived from the owner documents, not from signed
// scope.requirements or the current Issue registry. This is a mechanical floor,
// not a semantic proof. Changes to the source families/floor need independent review.
// The stage-specific resultKind distinguishes an implementation/slice from a real
// release test, and a disposition record from mandatory adoption of a library.
const design = 'docs/architecture/software/';
const engineering = design + 'ENGINEERING.md';
const structure = design + 'STRUCTURE.md';
const adapter = 'docs/adapter/';
const acceptance = adapter + 'T02-ACCEPTANCE-MATRIX.md';
const semantics = 'docs/BUSINESS-SEMANTICS.md';
const perception = 'docs/PERCEPTION-ARCHITECTURE.md';
const context = 'docs/BUSINESS-CONTEXT.md';
const lifecycle = 'docs/INTEGRATION-LIFECYCLE.md';
const evolution = 'docs/INTELLIGENT-EVOLUTION.md';
const release = 'docs/FIRST-RELEASE-GATES.md';
const roadmap = 'docs/PRODUCT-ROADMAP.md';
const schema = 'reference/S1-RC02-05/schemas/protocol.json';
const gates = 'reference/S1-RC02-05/OPEN-GATES.md';
const originalP2 = 'baseline/DSH-Handoff-4.5.6/02-Phase-2-Engineering-Handoff.md';
const originalArchitecture = 'baseline/architecture-baseline-1.0/Architecture-Baseline-1.0.md';
export const stageAuthorityPaths = Object.freeze([
  'docs/DEVELOPMENT-GOVERNANCE.md', engineering, structure, release, roadmap,
  ...['README', 'KERNELS', 'BUSINESS-DOMAINS', 'BINDING', 'INTEGRATION-EVOLUTION', 'WORKBENCH'].map((v) => design + v + '.md'),
  semantics, 'docs/ADAPTER-ENGINEERING-DESIGN.md', perception, context, lifecycle, evolution,
  adapter + 'T02-INTEGRATION-CONTRACT.md', acceptance,
  ...['ED-01-SDK-AND-MODULES', 'ED-02-PLATFORM-INSPECTION', 'ED-03-SEMANTICS-AND-MAPPING',
    'ED-03B-MAPPING-ENGINE-ADR', 'ED-04-BUILDER-AND-INDEPENDENT-VALIDATION',
    'ED-05-RUNTIME-AND-SYNCHRONIZATION', 'ED-06-PACKAGE-AND-LIFECYCLE', 'ED-07-FEEDBACK-AND-EVOLUTION']
    .map((v) => adapter + v + '.md'),
  schema, gates, originalP2, originalArchitecture,
]);
const series = (prefix, count, first = 1) => Array.from({ length: count }, (_, i) => prefix + String(i + first).padStart(2, '0'));
const groups = (pairs) => pairs.flatMap(([prefix, count]) => series(prefix, count));
const technology = ['language / runtime', 'workspace/build', 'host / composition', 'runtime core',
  'reactive business', 'incremental relational compute', 'database', 'typed SQL', 'data contract', 'policy',
  'state machines', 'IPC', 'adapter execution', 'presentation shell', 'server-state / read projections',
  'geometry/time', 'virtualization', 'rendering', 'animation', 'UI primitives', 'diagnostics', 'test', 'source gates', 'future capability'];
const techDisposition = new Set(['host / composition', 'incremental relational compute', 'state machines', 'IPC',
  'adapter execution', 'geometry/time', 'virtualization', 'rendering', 'animation', 'UI primitives', 'future capability']);
const adapterCases = groups([['SDK-',10],['INS-',12],['MAP-',20],['TECH-',8],['GEN-',12],['RT-',16],['PKG-',14],['EVO-',14]]);
const perceptionCases = groups([['P01-',6],['P02-',16],['P03-',13],['P04-',20],['P05-',16],['P06-',14],['P07-',5]]);
const bindingCases = groups([['B',29],['H',9],['C',10],['A',10],['X',5]]);
const conditionalBinding = new Set([...series('B',5,9), 'B18']);
const p2Cases = groups([['D-',8],['T-',4],['N-',6],['A-',6],['I-',4],['P-',4],['Q-',5]]);
const floorRows = (phase, path, anchors, resultKind, conditional = new Set()) => anchors.map((anchor) => ({
  id: path + '#' + anchor, path, anchor, phase, resultKind, conditional: conditional.has(anchor),
}));
export function stageSourceFloor(stage) {
  const rows = (path, anchors, resultKind, conditional) => floorRows(stage, path, anchors, resultKind, conditional);
  if (stage === 'M01') return [
    ...floorRows('M0', engineering, ['M0 baseline'], 'baseline'),
    ...floorRows('M1', engineering, ['M1 workspace','M1 module composition','M1 architecture gates','M1 continuity','M1 handoff'], 'foundation'),
    ...technology.flatMap((anchor) => floorRows('M1', structure, [anchor], techDisposition.has(anchor) ? 'disposition' : 'foundation')),
  ];
  if (stage === 'M2') return [
    ...rows(structure, series('XCON-',9), 'slice'),
    ...rows(acceptance, ['SDK-02','SDK-03','SDK-04','SDK-05','SDK-06','SDK-07','SDK-08','SDK-09','SDK-10',
      'MAP-02','MAP-05','MAP-06','MAP-09','MAP-14','MAP-19','TECH-02','TECH-06','TECH-07',
      'RT-03','RT-04','RT-08','RT-09','RT-10','RT-11','RT-12','RT-13','RT-14','RT-15'], 'slice'),
    ...rows(semantics, ['V04','V07','V11'], 'slice'),
  ];
  if (stage === 'M3') return [
    ...rows(semantics, series('V',11), 'implementation'),
    ...rows(acceptance, adapterCases, 'implementation'),
    ...rows(perception, perceptionCases, 'implementation'),
    ...rows(context, bindingCases, 'implementation', conditionalBinding),
    ...rows(lifecycle, groups([['ID-',10],['AS-',10],['KF-',10],['J',8]]), 'implementation'),
    // E04 has eight unnumbered scenario rows. Index their original order without
    // pretending these are original case IDs; any source edit requires re-review.
    ...rows(evolution, series('E04-row-',8), 'implementation'),
    ...rows(structure, series('XCON-',30), 'implementation'),
    ...rows(release, p2Cases, 'implementation'),
    ...rows(gates, Array.from({length:9},(_,i)=>'G'+(i+1)), 'implementation'),
    ...rows(release, [...series('FR-',11),'FR-13'], 'implementation'),
  ];
  if (stage === 'M4') return [
    ...rows(roadmap, series('EP-',8), 'real-validation'),
    ...rows(release, [...series('FR-',11),'FR-13'], 'real-validation'),
    ...rows(release, ['FR-12'], 'release-boundary'),
    ...rows(release, p2Cases, 'real-validation'),
    ...rows(engineering, Array.from({length:5},(_,i)=>'H'+(i+1)), 'real-validation'),
    ...rows(design + 'README.md', series('DP',4), 'real-validation'),
  ];
  return null;
}
export function coversSourceFloor(stage, requirements) {
  const floor = stageSourceFloor(stage);
  if (!floor || !Array.isArray(requirements) || !unique(requirements.map((r) => r?.id))) return false;
  const byId = new Map(requirements.map((r) => [r.id, r]));
  return floor.every((expected) => {
    const actual = byId.get(expected.id);
    return actual?.path === expected.path && actual.anchor === expected.anchor
      && actual.phase === expected.phase && actual.resultKind === expected.resultKind
      && (expected.conditional ? ['required','candidate','deferred'].includes(actual.disposition) : actual.disposition === 'required');
  });
}
// Detect changed IDs in the actual public owner documents as well as omissions
// from a signed scope. Only established owner formats are machine-checkable;
// an independent reviewer still assesses new prose and semantics.
export function sourceInventoryMatches(path, text) {
  const expected = [...new Set(['M01','M2','M3','M4'].flatMap(stageSourceFloor)
    .filter((r) => r.path === path).map((r) => r.anchor))];
  if (!expected.length) return true;
  if (typeof text !== 'string') return false;
  const lines = text.split(/\r?\n/);
  const cells = lines.filter((l) => l.startsWith('|')).map((l) => l.split('|')[1].trim());
  const tokens = (input, pattern) => [...input.matchAll(pattern)].map((m) => m[0]);
  const tableAfter = (start, skip) => {
    if (start < 0) return [];
    const result = [];
    for (const line of lines.slice(start + skip)) {
      if (!line.startsWith('|')) break;
      result.push(line.split('|')[1].trim());
    }
    return result;
  };
  let actual;
  if (path === structure) {
    actual = [...tableAfter(lines.findIndex((l) => l.includes('**A. 完整推荐技术基线')), 4),
      ...cells.filter((v) => /^XCON-\d{2}$/.test(v))];
  } else if (path === engineering) {
    actual = [...cells.filter((v) => /^M[01] [a-z]/.test(v)),
      ...cells.filter((v) => /^H\d+\s/.test(v)).map((v) => v.split(' ')[0])];
  } else if (path === semantics) actual = cells.filter((v) => /^V\d{2}$/.test(v));
  else if (path === acceptance) actual = cells.filter((v) => /^(SDK|INS|MAP|TECH|GEN|RT|PKG|EVO)-\d{2}$/.test(v));
  else if (path === perception) actual = cells.filter((v) => /^P\d{2}-\d{2}$/.test(v));
  else if (path === context) {
    actual = [...lines.filter((l) => l.startsWith('独立验收候选：B01')
      || l.startsWith('条件性验收增量（B09') || l.includes('独立验收候选 B14'))
      .flatMap((l) => tokens(l, /\bB\d{2}\b/g)), ...cells.filter((v) => /^[BHCAX]\d{2}$/.test(v))];
  } else if (path === lifecycle) {
    actual = [...lines.filter((l) => l.startsWith('独立预期（合成 oracle')
      || l.startsWith('独立组合验收候选（TD') || l.startsWith('独立验收候选（合成输入固定'))
      .flatMap((l) => tokens(l, /\b(?:ID|AS|KF)-\d{2}\b/g)),
      ...cells.filter((v) => /^J\d{2}\s/.test(v)).map((v) => v.split(' ')[0])];
  } else if (path === evolution) {
    actual = series('E04-row-', tableAfter(lines.findIndex((l) => l.startsWith('| 预先固定输入/操作')), 2).length);
  } else if (path === release) actual = cells.filter((v) => /^(FR|D|T|N|A|I|P|Q)-\d{2}$/.test(v));
  else if (path === roadmap) actual = cells.filter((v) => /^EP-\d{2}$/.test(v));
  else if (path === gates) actual = cells.filter((v) => /^G\d+$/.test(v));
  else if (path === design + 'README.md') actual = tokens(text, /\bDP\d{2}\b/g);
  else return false;
  return equalSet([...new Set(actual)], expected);
}
const inventoryPaths = new Set(['M01','M2','M3','M4'].flatMap(stageSourceFloor).map((r) => r.path));
function publicAuthorityPath(path) {
  return typeof path === 'string' && (path.startsWith('docs/') || stageAuthorityPaths.includes(path)
    || path.startsWith('verification/legacy/sim03-04/'))
    && /^[A-Za-z0-9_./-]+$/.test(path) && !path.split('/').some((p) => !p || p === '.' || p === '..');
}
async function currentAuthority(refs, read, id, commit, complete = false) {
  if (!Array.isArray(refs) || !refs.length || refs.length > 64 || !unique(refs.map((r) => r?.path))
    || (complete && !stageAuthorityPaths.every((path) => refs.some((r) => r?.path === path)))) return false;
  for (const r of refs) {
    if (!publicAuthorityPath(r?.path) || !sha.test(r.blob)) return false;
    const file = await read('authority', id + ':' + r.path, '/contents/' + r.path + '?ref=' + commit);
    if (file?.type !== 'file' || file.path !== r.path || file.sha !== r.blob) return false;
    if (complete && inventoryPaths.has(r.path)) {
      if (file.encoding !== 'base64' || typeof file.content !== 'string') return false;
      const bytes = Buffer.from(file.content, 'base64');
      const blob = createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
      if (blob !== r.blob || !sourceInventoryMatches(r.path, bytes.toString('utf8'))) return false;
    }
  }
  return true;
}
function approval(envelope, trust, kind, subject, verifier, now) {
  const a = signed(envelope, trust, 'maintainer', kind, now);
  return !!(a && a.principal !== verifier.principal && a.p.subjectDigest === evidenceDigest(subject)
    && Date.parse(a.p.signedAt) >= Date.parse(verifier.p.signedAt));
}

async function newAcceptance(registry, e, task, pr, decision, read, commit, now) {
  const trust = registry.trust;
  const v = signed(e.proof, trust, 'verifier', 'capability-verification', now);
  if (!v) return null;
  const p = v.p;
  const bound = ['id', 'type', 'at', 'capability', 'issue', 'pr', 'head', 'delivery', 'decisionComment', 'verificationComment', 'authorizationRevision', 'attempt'];
  if (!bound.every((k) => p.event?.[k] === e[k]) || p.baselineId !== registry.baselineId || p.result !== 'pass'
    || !nonempty(p.authorizationRevision) || p.authorizationRevision !== e.authorizationRevision
    || !nonempty(p.attempt) || p.attempt !== e.attempt || !nonempty(p.implementer)
    || p.implementer === v.principal || pr?.user?.login !== p.implementer || !sha.test(p.base)
    || !digestPattern.test(p.taskSha256) || !digestPattern.test(p.reportSha256) || !digestPattern.test(p.decisionSha256)
    || !Array.isArray(p.requirements) || !p.requirements.length || !unique(p.requirements) || !p.requirements.every(nonempty)
    || !p.requirementDigests || !equalSet(Object.keys(p.requirementDigests), p.requirements)
    || !Object.values(p.requirementDigests).every((d) => typeof d === 'string' && digestPattern.test(d))
    || !positive(p.runId) || !positive(p.jobId) || !positive(p.runAttempt) || !sha.test(p.workflowBlob)
    || !Array.isArray(trust.workflowBlobs) || !trust.workflowBlobs.includes(p.workflowBlob)
    || Date.parse(p.signedAt) > Date.parse(e.at)
    || !pr?.merged || pr.base.ref !== 'main' || pr.merge_commit_sha !== e.delivery || pr.head.sha !== e.head
    || !nonempty(task?.body) || textDigest(task.body) !== p.taskSha256
    || !nonempty(decision?.body) || textDigest(decision.body) !== p.decisionSha256) return null;
  const [report, ancestry, delivered, run, job, checks, workflow] = await Promise.all([
    read('independent-report', e.id, '/issues/comments/' + e.verificationComment),
    read('ancestry', e.id, '/compare/' + e.delivery + '...' + commit),
    read('delivery', e.id, '/commits/' + e.delivery),
    read('workflow-run', e.id, '/actions/runs/' + p.runId),
    read('workflow-job', e.id, '/actions/jobs/' + p.jobId),
    read('delivery-ci', e.id, '/commits/' + e.delivery + '/check-runs?check_name=windows&per_page=100'),
    read('workflow-file', e.id, '/contents/.github/workflows/foundation.yml?ref=' + e.delivery),
  ]);
  if (report?.issue_url !== 'https://api.github.com/repos/' + repository + '/issues/' + e.issue
    || !nonempty(report.body) || textDigest(report.body) !== p.reportSha256 || !unedited(report)
    || Date.parse(report.created_at) > Date.parse(p.signedAt)
    || !['ahead', 'identical'].includes(ancestry?.status)
    || delivered?.sha !== e.delivery || delivered.parents?.[0]?.sha !== p.base
    || run?.id !== p.runId || run.repository?.full_name !== repository || run.path !== '.github/workflows/foundation.yml'
    || run.event !== 'push' || run.head_branch !== 'main' || run.head_sha !== e.delivery || run.run_attempt !== p.runAttempt
    || run.status !== 'completed' || run.conclusion !== 'success'
    || job?.id !== p.jobId || job.run_id !== p.runId || job.run_attempt !== p.runAttempt || job.head_sha !== e.delivery
    || job.name !== 'windows' || job.status !== 'completed' || job.conclusion !== 'success'
    || !['Run pnpm install --frozen-lockfile', 'Run pnpm check:deps', 'Run pnpm typecheck', 'Run pnpm build --skip-nx-cache', 'Run pnpm test', 'Run node tests/harness/main.mjs'].every((name) => job.steps?.some((step) => step.name === name && step.status === 'completed' && step.conclusion === 'success'))
    || workflow?.type !== 'file' || workflow.sha !== p.workflowBlob
    || !checks?.check_runs?.some((c) => c.name === 'windows' && c.status === 'completed' && c.conclusion === 'success'
      && c.head_sha === e.delivery && c.app?.id === 15368 && job.check_run_url === 'https://api.github.com/repos/' + repository + '/check-runs/' + c.id)
    || !await currentAuthority(p.authority, read, e.id, commit)) return null;
  return { requirements: p.requirements, requirementDigests: p.requirementDigests, authority: p.authority, proofDigest: evidenceDigest(p), implementer: p.implementer };
}

// Stage scope is independently enumerated and signed; the registry's candidate
// capability/mapping list is compared with that enumeration, not used to derive it.
async function stageEvidence(registry, stage, records, read, commit, latest, verified, now) {
  const trust = registry.trust;
  const result = { coverage: false, exit: false };
  const scope = signed(records?.scope, trust, 'verifier', 'stage-scope', now);
  if (!scope) return result;
  const p = scope.p;
  const caps = registry.capabilities.filter((c) => c.stage === stage.id);
  if (p.stage !== stage.id || p.baselineId !== registry.baselineId || !caps.length
    || p.capabilitiesDigest !== scopeCapabilityDigest(caps) || p.stageDigest !== evidenceDigest(stage)
    || !Array.isArray(p.requirements) || !p.requirements.length || !unique(p.requirements.map((r) => r?.id))
    || !coversSourceFloor(stage.id, p.requirements)
    || !Array.isArray(records.mappings) || !equalSet(records.mappings.map((m) => m?.id), p.requirements.map((r) => r?.id))
    || !await currentAuthority(p.authority, read, stage.id, commit, true)
    || !approval(records.scopeDecision, trust, 'stage-scope-decision', { scope: p, mappings: records.mappings }, scope, now)) return result;
  const maps = new Map(records.mappings.map((m) => [m.id, m]));
  const required = p.requirements.filter((r) => r?.disposition === 'required');
  const phases = stage.id === 'M01' ? ['M0', 'M1'] : [stage.id];
  if (!required.length || !phases.every((phase) => required.some((r) => r.phase === phase))
    || !p.requirements.every((r) => {
    if (!nonempty(r?.id) || !phases.includes(r.phase) || !nonempty(r.anchor) || !p.authority.some((a) => a.path === r.path)
      || !['required', 'candidate', 'deferred'].includes(r.disposition)) return false;
    const m = maps.get(r.id);
    if (!m || !nonempty(m.owner) || !nonempty(m.acceptance) || m.disposition !== r.disposition) return false;
    if (r.disposition === 'required') return caps.some((c) => c.id === m.capability && c.issue === m.issue);
    return nonempty(m.reason) && nonempty(m.target) && nonempty(m.trigger);
  }) || !caps.every((c) => required.some((r) => maps.get(r.id)?.capability === c.id))) return result;
  result.coverage = true;
  const exit = signed(records.exit, trust, 'verifier', 'stage-exit', now);
  if (!exit) return result;
  const x = exit.p;
  const currentEvents = caps.map((c) => latest.get(c.id));
  if (x.stage !== stage.id || x.baselineId !== registry.baselineId
    || x.scopeDigest !== evidenceDigest({ scope: p, mappings: records.mappings })
    || Date.parse(x.signedAt) < Date.parse(scope.p.signedAt)
    || !sha.test(x.delivery) || !Array.isArray(x.events) || !currentEvents.every((e) => e?.type === 'accepted' && verified[e.id])
    || !equalSet(x.events.map((e) => e?.id), currentEvents.map((e) => e.id))
    || !x.events.every((e) => verified[e.id]?.proofDigest === e.digest)
    || currentEvents.some((e) => Date.parse(e.at) > Date.parse(x.signedAt)
      || [scope.principal, exit.principal].includes(verified[e.id].implementer))
    || !x.phaseResults || !equalSet(Object.keys(x.phaseResults), phases)
    || !Object.values(x.phaseResults).every((m) => m?.result === 'pass' && nonempty(m.evidence))
    || !required.every((r) => {
      const mapping = maps.get(r.id), e = latest.get(mapping.capability), proof = verified[e?.id];
      return proof?.requirements.includes(r.id)
        && proof.requirementDigests[r.id] === evidenceDigest({ requirement: r, mapping })
        && proof.authority.some((a) => a.path === r.path && p.authority.some((b) => b.path === a.path && b.blob === a.blob));
    })
    || !x.md || !equalSet(Object.keys(x.md), Array.from({ length: 7 }, (_, i) => 'MD-0' + (i + 1)))
    || !Object.values(x.md).every((m) => m?.result === 'pass' && nonempty(m.evidence))
    || !approval(records.exitDecision, trust, 'stage-exit-decision', x, exit, now)) return result;
  const ancestor = await read('stage-delivery', stage.id, '/compare/' + x.delivery + '...' + commit);
  if (!['ahead', 'identical'].includes(ancestor?.status)) return result;
  for (const e of currentEvents) {
    const relation = await read('stage-event-delivery', e.id, '/compare/' + e.delivery + '...' + x.delivery);
    if (!['ahead', 'identical'].includes(relation?.status)) return result;
  }
  result.exit = true;
  return result;
}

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
  const observed = { commit, tasks: {}, prs: {}, proofs: {}, stageProofs: {}, errors: {} };
  const verified = Object.create(null);
  const now = Date.now();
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
  const latest = new Map(validate(registry).filter((e) => Date.parse(e.at) <= now).map((e) => [e.capability, e]));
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
    // Old comment-only proofs cannot accept new events. A real independent signed
    // report and exact GitHub delivery evidence are now required.
    if (!isLegacyAcceptance(e)) {
      let proof = null;
      try {
        if (owns) proof = await newAcceptance(registry, e, observed.tasks[e.issue], full.get(e.pr), decision, read, commit, now);
      } catch { /* malformed/unavailable proof is not acceptance */ }
      observed.proofs[e.id] = !!proof;
      if (proof) verified[e.id] = proof;
      else observed.errors['evidence:' + e.id] ??= 'trusted_independent_proof_unavailable';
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
  for (const stage of registry.stages) {
    const records = registry.stageEvidence?.[stage.id];
    if (!records) continue;
    try { observed.stageProofs[stage.id] = await stageEvidence(registry, stage, records, read, commit, latest, verified, now); }
    catch { observed.stageProofs[stage.id] = { coverage: false, exit: false }; }
    if (!observed.stageProofs[stage.id].coverage || (records.exit && !observed.stageProofs[stage.id].exit)) {
      observed.errors['stage-evidence:' + stage.id] ??= 'invalid_or_inconsistent';
    }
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
