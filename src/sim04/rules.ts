import { name, SyncFault, type Checkpoint, type SourceRow } from '../sim03/connector.ts';
import type { Fragment } from '../sim03/adapter.ts';

type Role = 'owner' | 'participant';
type RecordIdentity = SourceRow & { resource: string; title: string; sourceRevision: number };
type Identity = RecordIdentity & { table: 'person' };
type Work = RecordIdentity & {
  table: 'requirement' | 'task';
  label: string;
  closedAt?: string;
  person?: string;
  role?: Role;
  parentCode?: string;
  approvedParent?: string;
  linkCode?: string;
};
export type EnterpriseRow = Identity | Work;

type State = { phase: 'acceptance' | 'closure' | 'implementation'; execution: 'active' | 'ended'; completion: 'complete' | 'not-complete' };
type Decision = { kind: 'value'; value: State } | { kind: 'unknown' };
type RuleBundle = {
  ruleRef: string;
  version: string;
  decode(input: unknown): EnterpriseRow;
  state(label: string): Decision;
};

export function record(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new SyncFault('invalid');
  return input as Record<string, unknown>;
}

function required(input: unknown): string {
  if (typeof input !== 'string' || !input.length || input.length > 512) throw new SyncFault('invalid');
  return input;
}

function identifier(input: unknown): string {
  if (!name(input)) throw new SyncFault('invalid');
  return input;
}

function optionalId(input: unknown): string | undefined {
  return input === undefined ? undefined : identifier(input);
}

function revision(input: unknown): number {
  if (typeof input !== 'number' || !Number.isSafeInteger(input) || input < 1) throw new SyncFault('invalid');
  return input;
}

function timestamp(input: unknown): string | undefined {
  if (input === undefined) return undefined;
  const value = required(input);
  const date = new Date(value);
  if (!Number.isFinite(date.valueOf()) || date.toISOString() !== value) throw new SyncFault('invalid');
  return value;
}

function responsibility(person: unknown, role: unknown): Pick<Work, 'person' | 'role'> {
  if (person === undefined && role === undefined) return {};
  if (role !== 'owner' && role !== 'participant') throw new SyncFault('invalid');
  return { person: identifier(person), role };
}

function defineRule(ruleRef: string, decode: RuleBundle['decode'], dictionary: Record<string, State>): RuleBundle {
  const states = new Map(Object.entries(dictionary));
  return Object.freeze({
    ruleRef, version: '1.0.0', decode,
    state(label: string): Decision {
      const value = states.get(label);
      return value ? { kind: 'value', value: { ...value } } : { kind: 'unknown' };
    },
  });
}

const active: State = { phase: 'implementation', execution: 'active', completion: 'not-complete' };

const orchid = defineRule('orchid-workflow', input => {
  const row = record(input);
  const identity = {
    key: identifier(row.key), rev: revision(row.revision), sourceRevision: revision(row.recordVersion),
    title: required(row.summary),
  };
  if (row.category === 'employee') return { ...identity, table: 'person', resource: 'employee' };
  if (row.category !== 'initiative' && row.category !== 'activity') throw new SyncFault('invalid');
  return {
    ...identity, table: row.category === 'initiative' ? 'requirement' : 'task', resource: row.category,
    label: required(row.status), closedAt: timestamp(row.closedAt),
    ...responsibility(row.account, row.role),
    parentCode: optionalId(row.parentCode), approvedParent: optionalId(row.parentId), linkCode: optionalId(row.linkCode),
  };
}, { Resolved: { phase: 'acceptance', execution: 'active', completion: 'not-complete' }, Open: active });

const cedar = defineRule('cedar-workflow', input => {
  const row = record(input);
  const meta = record(row.meta);
  const fields = record(row.fields);
  const identity = {
    key: identifier(meta.id), rev: revision(meta.sequence), sourceRevision: revision(meta.version),
    title: required(fields.name),
  };
  if (meta.kind === 'account') return { ...identity, table: 'person', resource: 'account' };
  if (meta.kind !== 'request' && meta.kind !== 'ticket') throw new SyncFault('invalid');
  const lifecycle = record(fields.lifecycle);
  const allocation = fields.allocation === undefined ? {} : record(fields.allocation);
  return {
    ...identity, table: meta.kind === 'request' ? 'requirement' : 'task', resource: meta.kind,
    label: required(lifecycle.label), closedAt: timestamp(lifecycle.terminalAt),
    ...responsibility(allocation.subject, allocation.capacity),
    parentCode: optionalId(fields.parent), approvedParent: optionalId(fields.parentId), linkCode: optionalId(fields.code),
  };
}, { Resolved: { phase: 'closure', execution: 'ended', completion: 'complete' }, Backlog: active });

export function verifySourceVersion(earlier: EnterpriseRow, later: EnterpriseRow): void {
  if (later.sourceRevision < earlier.sourceRevision) throw new SyncFault('conflict');
  if (later.sourceRevision !== earlier.sourceRevision) return;

  // The normalized row preserves business fields in deterministic order. The view
  // sequence can change when identical source facts are replayed within that view.
  const { rev: earlierSequence, ...earlierFact } = earlier;
  const { rev: laterSequence, ...laterFact } = later;
  if (JSON.stringify(earlierFact) !== JSON.stringify(laterFact)) throw new SyncFault('conflict');
}

export const enterprises = Object.freeze({ orchid, cedar });
export type Enterprise = keyof typeof enterprises;
export const collectionKey = (...parts: readonly string[]) => JSON.stringify(parts);

const types = { person: 'core.person', requirement: 'work.requirement', task: 'work.task' } as const;
const instant = (value: string) => ({ kind: 'instant' as const, value });

export function materialize(namespaceId: string, source: string, enterprise: Enterprise, cp: Checkpoint<EnterpriseRow>): Fragment {
  const rule = enterprises[enterprise];
  const out: Fragment = { entities: [], assertions: [], resolutions: [], events: [], relations: [], bindings: [], evidence: [] };
  const ref = (row: EnterpriseRow) => ({ namespaceId, type: types[row.table], id: collectionKey(source, row.key) });
  const proofOf = (row: EnterpriseRow) => collectionKey(source, row.resource, row.key, String(row.sourceRevision));
  const sourceOf = (row: EnterpriseRow) => ({
    sourceInstanceId: source, externalId: row.key, resourceType: row.resource, revision: String(row.sourceRevision),
  });
  const byKey = new Map(cp.rows.map(row => [row.key, row]));
  const observed = new Map(cp.audit.map(item => [item.entry.seq, item.observedAt]));
  const byCode = new Map<string, Work[]>();
  for (const row of cp.rows) {
    if (row.table !== 'requirement' || !row.linkCode) continue;
    const candidates = byCode.get(row.linkCode) ?? [];
    candidates.push(row);
    byCode.set(row.linkCode, candidates);
  }

  const relate = (from: EnterpriseRow, to: EnterpriseRow, type: 'responsible_for' | 'belongs_to', evidence: Work, role?: Role) => {
    out.relations.push({
      id: collectionKey(source, type, from.key, to.key, role ?? ''),
      from: ref(from), to: ref(to), type, ...(role ? { role } : {}),
      sourceRefs: [sourceOf(evidence)], evidenceRefs: [proofOf(evidence)],
    });
  };

  for (const row of cp.rows) {
    const subject = ref(row);
    const evidence = proofOf(row);
    const raw = sourceOf(row);
    const observedAt = observed.get(row.rev) ?? cp.at;
    const data: Record<string, unknown> = row.table === 'person'
      ? { title: row.title }
      : { title: row.title, displayId: row.key };
    out.entities.push({ ref: subject, revision: raw.revision, sourceRefs: [raw], data });
    out.evidence.push({ id: evidence, source: raw, observedAt });
    out.bindings.push({
      id: collectionKey(source, 'binding', row.resource, row.key),
      externalIdentity: raw, canonicalRef: subject, state: 'active', evidenceRefs: [evidence],
    });
    if (row.table === 'person') continue;

    const decision = rule.state(row.label);
    const state: Record<string, unknown> = { sourceState: row.label };
    if (decision.kind === 'value') Object.assign(state, decision.value);
    data.state = state;
    if (row.table === 'requirement' && state.completion === 'complete' && row.closedAt) {
      data.completedAt = instant(row.closedAt);
    }
    for (const property of ['sourceState', 'phase', 'execution', 'completion']) {
      const path = 'state.' + property;
      const value = state[property];
      const policy = { subject, property: path, policyRef: rule.ruleRef, policyVersion: rule.version };
      if (value === undefined) {
        out.resolutions.push({ ...policy, state: 'unknown', selectedAssertions: [] });
        continue;
      }
      const assertionId = collectionKey(evidence, path);
      out.assertions.push({
        id: assertionId, subject, property: path, value, observedAt, evidenceRefs: [evidence], authority: 'enterprise',
        ...(property === 'sourceState' ? { formation: 'observed' } : {
          formation: 'mapped', ruleRef: rule.ruleRef, ruleVersion: rule.version,
        }),
      });
      out.resolutions.push({ ...policy, state: 'resolved', value, selectedAssertions: [assertionId] });
    }
    const account = row.person === undefined ? undefined : byKey.get(row.person);
    if (account?.table === 'person' && row.role) relate(account, row, 'responsible_for', row, row.role);
    if (row.table === 'task' && row.parentCode) {
      const candidates = byCode.get(row.parentCode);
      // A filtered registry can conceal additional candidates. Require source confirmation
      // of the exact target plus a unique authorized match before exposing a relation.
      if (candidates?.length === 1 && candidates[0].key === row.approvedParent) {
        relate(row, candidates[0], 'belongs_to', row);
      }
    }
  }

  for (const { entry, observedAt, arrival } of cp.audit) {
    const { at, before, after } = entry;
    if (before === null || before.table === 'person' || after.table === 'person' || before.label === after.label) continue;
    const previous = rule.state(before.label);
    const next = rule.state(after.label);
    const reopened = previous.kind === 'value' && previous.value.completion === 'complete'
      && next.kind === 'value' && next.value.completion === 'not-complete';
    const type = reopened ? 'reopened' : 'state-changed';
    const changeId = collectionKey(after.resource, after.key, String(after.sourceRevision));
    const raw = { sourceInstanceId: source, resourceType: 'audit', externalId: changeId, revision: String(after.sourceRevision) };
    const evidence = collectionKey(source, 'audit', changeId);
    out.evidence.push({ id: evidence, source: raw, observedAt });
    out.events.push({
      id: collectionKey(source, 'event', changeId), type, subject: ref(after), occurredAt: instant(at),
      observedAt, sourceRefs: [raw], evidenceRefs: [evidence], detection: 'native', arrival, label: type,
    });
  }
  return out;
}
