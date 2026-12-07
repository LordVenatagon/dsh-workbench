import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  freezeCandidate, reviewableCapabilities, sha256, verifiedBytes,
  type ValidationPlan, type ValidationReport,
} from '../../src/sim05/candidate.ts';

const artifact = (id: string) => freezeCandidate(Buffer.from(id), id, '1').ref;
const required = { V1: ['http'], V2: ['rc.2'], V3: ['business'], V4: ['projection'] } as const;
const plan: ValidationPlan = {
  candidate: artifact('candidate'), sdk: artifact('sdk'), suite: artifact('suite'),
  runnerRef: artifact('runner'), oracleCommitment: sha256(Buffer.from('public development check')),
  scopeRef: 'mine', environmentRef: 'fixture',
  capabilities: [
    { key: 'work', dependsOn: ['identity'], required, partialOutputCheck: 'output-isolated' },
    { key: 'identity', dependsOn: [], required, partialOutputCheck: 'output-isolated' },
    { key: 'schedule', dependsOn: ['work'], required, partialOutputCheck: 'output-isolated' },
  ],
};
const check = (layer: ValidationReport['checks'][number]['layer'], capabilityKey: string | null, caseId: string) =>
  ({ layer, capabilityKey, caseId, state: 'pass' as const, evidenceRefs: ['development-observation'] });
const report: ValidationReport = {
  ...plan,
  checks: [
    ...['S1', 'S2', 'S3', 'S4'].map((id) => check('safety', null, id)),
    ...plan.capabilities.flatMap(({ key }) => [
      check('V1', key, 'http'), check('V2', key, 'rc.2'), check('V3', key, 'business'),
      check('V4', key, 'projection'), check('safety', key, 'output-isolated'),
    ]),
  ],
};
const keys = plan.capabilities.map(({ key }) => key);

test('binds the exact candidate bytes across the freeze and verify boundary', () => {
  const input = Buffer.from('export const candidate = 1');
  const { bytes, ref } = freezeCandidate(input, 'candidate', '1');
  input.fill(0);
  assert.throws(() => verifiedBytes(input, ref.digest), /integrity mismatch/);
  const verified = verifiedBytes(bytes, ref.digest);
  bytes.fill(0);
  assert.equal(sha256(verified), ref.digest);
  assert.throws(() => verifiedBytes(verified, 'sha256:wrong'), /invalid candidate digest/);
});

test('rejects stale bindings, an omitted safety gate, and ambiguous report rows', () => {
  assert.deepEqual(reviewableCapabilities(plan, report, 'mine', keys), keys);
  assert.deepEqual(reviewableCapabilities(plan, report, 'enterprise', keys), []);
  for (const ref of ['candidate', 'sdk', 'suite', 'runnerRef'] as const) {
    const changed = { ...report, [ref]: { ...report[ref], digest: artifact('substitution').digest } };
    assert.deepEqual(reviewableCapabilities(plan, changed, 'mine', keys), []);
  }
  const missing = report.checks.filter(({ caseId }) => caseId !== 'S3');
  assert.deepEqual(reviewableCapabilities(plan, { ...report, checks: missing }, 'mine', keys), []);
  const duplicates = [...report.checks, report.checks[0]];
  assert.deepEqual(reviewableCapabilities(plan, { ...report, checks: duplicates }, 'mine', keys), []);
});

test('blocks a semantically failed slice and its dependents despite a passing protocol check', () => {
  const checks = report.checks.map((entry) => entry.layer === 'V3' && entry.capabilityKey === 'work'
    ? { ...entry, state: 'fail' as const } : entry);
  assert.deepEqual(reviewableCapabilities(plan, { ...report, checks }, 'mine', keys), ['identity']);
  assert.deepEqual(reviewableCapabilities(plan, report, 'mine', ['work']), []);
  const withoutProof = checks.filter(({ caseId }) => caseId !== 'output-isolated');
  assert.deepEqual(reviewableCapabilities(plan, { ...report, checks: withoutProof }, 'mine', keys), []);
});

test('requires positive isolation proof after dependency closure and rejects cycles', () => {
  const cycle: ValidationPlan = {
    ...plan,
    capabilities: plan.capabilities.map((capability) => capability.key === 'work'
      ? { ...capability, dependsOn: ['schedule'] } : capability),
  };
  assert.deepEqual(reviewableCapabilities(cycle, report, 'mine', keys), ['identity']);
  const checks = report.checks.filter(({ caseId }) => caseId !== 'output-isolated');
  assert.deepEqual(reviewableCapabilities(cycle, { ...report, checks }, 'mine', keys), []);
});
