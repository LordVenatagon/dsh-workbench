import { createHash, timingSafeEqual } from 'node:crypto';

export type Sha256 = `sha256:${string}`;
export type ArtifactRef = Readonly<{ id: string; version: string; digest: Sha256 }>;

export function sha256(bytes: Uint8Array): Sha256 {
  return `sha256:${createHash('sha256').update(bytes).digest('hex')}`;
}

export function freezeCandidate(content: Uint8Array, id: string, version: string) {
  if (!id.trim() || !version.trim()) throw new Error('candidate identity required');
  const bytes = Buffer.from(content);
  const ref: ArtifactRef = Object.freeze({ id, version, digest: sha256(bytes) });
  return { bytes, ref };
}

// The caller must pass these returned bytes to the runner, without reopening the source.
export function verifiedBytes(bytes: Uint8Array, expected: Sha256): Buffer {
  if (!/^sha256:[a-f0-9]{64}$/.test(expected)) throw new Error('invalid candidate digest');
  const copy = Buffer.from(bytes);
  const actual = sha256(copy);
  if (!timingSafeEqual(Buffer.from(actual), Buffer.from(expected))) {
    throw new Error('candidate integrity mismatch');
  }
  return copy;
}

type Layer = 'V1' | 'V2' | 'V3' | 'V4';
const layers: readonly Layer[] = ['V1', 'V2', 'V3', 'V4'];
const safety = ['S1', 'S2', 'S3', 'S4'];
type Check = Readonly<{
  layer: Layer | 'safety';
  capabilityKey: string | null;
  caseId: string;
  state: 'pass' | 'fail' | 'unverified' | 'unsupported';
  evidenceRefs: readonly string[];
}>;

type ValidationBinding = Readonly<{
  candidate: ArtifactRef;
  sdk: ArtifactRef;
  suite: ArtifactRef;
  runnerRef: ArtifactRef;
  oracleCommitment: Sha256;
  scopeRef: string;
  environmentRef: string;
}>;

type CapabilityPlan = Readonly<{
  key: string;
  dependsOn: readonly string[];
  required: Readonly<Record<Layer, readonly string[]>>;
  partialOutputCheck: string;
}>;

export type ValidationPlan = ValidationBinding & Readonly<{
  capabilities: readonly CapabilityPlan[];
}>;
export type ValidationReport = ValidationBinding & Readonly<{ checks: readonly Check[] }>;

function sameArtifact(expected: ArtifactRef, reported: ArtifactRef): boolean {
  return Boolean(expected.id.trim() && expected.version.trim()) && expected.id === reported.id && expected.version === reported.version
    && /^sha256:[a-f0-9]{64}$/.test(expected.digest) && expected.digest === reported.digest;
}

// Both inputs belong to the independent verifier's trust boundary. This helper only
// computes what the reviewer may consider. It does not authenticate reports or grant access.
export function reviewableCapabilities(
  plan: ValidationPlan, report: ValidationReport, scopeRef: string, requested: readonly string[],
): string[] {
  if (!sameArtifact(plan.candidate, report.candidate) || !sameArtifact(plan.sdk, report.sdk)
    || !sameArtifact(plan.suite, report.suite) || !sameArtifact(plan.runnerRef, report.runnerRef)
    || !/^sha256:[a-f0-9]{64}$/.test(plan.oracleCommitment) || plan.oracleCommitment !== report.oracleCommitment
    || !scopeRef || plan.scopeRef !== scopeRef || report.scopeRef !== scopeRef
    || !plan.environmentRef || plan.environmentRef !== report.environmentRef) return [];

  const selected = new Set(requested);
  const policies = new Map(plan.capabilities.map((policy) => [policy.key, policy]));
  if (policies.size !== plan.capabilities.length || selected.has('')) return [];
  if ([...selected].some((key) => !policies.has(key))) return [];
  const checks = new Map<string, Check>();
  for (const check of report.checks) {
    const key = JSON.stringify([check.layer, check.capabilityKey, check.caseId]);
    if (checks.has(key)) return [];
    checks.set(key, check);
    if (check.layer === 'safety' && check.capabilityKey === null && check.state !== 'pass') return [];
  }
  const passed = (layer: Check['layer'], cap: Check['capabilityKey'], id: string) => {
    const check = checks.get(JSON.stringify([layer, cap, id]));
    return Boolean(id && check?.state === 'pass' && check.evidenceRefs.length
      && check.evidenceRefs.every((ref) => ref.trim()));
  };
  if (!safety.every((id) => passed('safety', null, id))) return [];

  const candidates = plan.capabilities.filter((policy) => selected.has(policy.key)
    && layers.every((layer) => policy.required[layer].length > 0
      && policy.required[layer].every((id) => passed(layer, policy.key, id))));
  const partial = candidates.length !== plan.capabilities.length;
  const eligible = new Set<string>();
  let previousSize: number;
  do {
    previousSize = eligible.size;
    for (const policy of candidates) {
      if (partial && !passed('safety', policy.key, policy.partialOutputCheck)) continue;
      if (policy.dependsOn.every((key) => eligible.has(key))) eligible.add(policy.key);
    }
  } while (eligible.size !== previousSize);

  // A missing or cyclic dependency can turn an initially full selection into a subset.
  if (!partial && eligible.size !== plan.capabilities.length) {
    return reviewableCapabilities(plan, report, scopeRef, [...eligible]);
  }
  return requested.filter((key, index) => eligible.has(key) && requested.indexOf(key) === index);
}
