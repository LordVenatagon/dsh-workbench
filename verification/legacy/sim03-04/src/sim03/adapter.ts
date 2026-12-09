import { readFileSync } from 'node:fs';
import AjvModule from 'ajv/dist/2020.js';
import formatsModule from 'ajv-formats';
import { SyncFault, type Checkpoint, type RawRow, type Source } from './connector.ts';

export type MappingVersion = 'sim03-v1' | 'sim03-v2';
type Ref = { namespaceId: string; type: string; id: string };
type SourceRef = { sourceInstanceId: string; resourceType: string; externalId: string; revision: string };
type Entity = { ref: Ref; revision: string; sourceRefs: SourceRef[]; data: Record<string, unknown> };
type Evidence = { id: string; source: SourceRef; observedAt: string };
type Assertion = {
  id: string; subject: Ref; property: string; value: unknown; formation: 'observed' | 'mapped';
  authority: 'enterprise'; evidenceRefs: string[]; observedAt: string; ruleRef?: string; ruleVersion?: string;
};
type Resolution = {
  subject: Ref; property: string; state: 'resolved' | 'unknown'; value?: unknown;
  selectedAssertions: string[]; policyRef: string; policyVersion: string;
};
type Event = {
  id: string; type: string; subject: Ref; occurredAt: {kind: 'instant'; value: string};
  observedAt: string; sourceRefs: SourceRef[]; evidenceRefs: string[];
  detection: 'native'; arrival: 'live' | 'backfill'; label: string;
};
type Relation = {
  id: string; type: 'retries' | 'reverts' | 'responsible_for' | 'belongs_to'; from: Ref; to: Ref; role?: string; sourceRefs: SourceRef[]; evidenceRefs: string[];
};
type Binding = {
  id: string; canonicalRef: Ref; externalIdentity: SourceRef; state: 'active'; evidenceRefs: string[];
};
export type Fragment = {
  entities: Entity[]; evidence: Evidence[]; assertions: Assertion[]; resolutions: Resolution[];
  events: Event[]; relations: Relation[]; bindings: Binding[];
};
export type CoverageState = 'complete' | 'partial' | 'forbidden' | 'error' | 'unknown';
export type Coverage = { sourceInstanceId: string; scope: string; state: CoverageState; cursor?: string };
type Capability = {
  key: string; platform: 'supported' | 'unknown'; access: 'allowed' | 'denied' | 'unknown';
  implementation: 'ready'; health: 'ready' | 'stale' | 'error' | 'unknown'; coverage: string;
};
export type Snapshot = Fragment & {
  protocolVersion: '1.0.0-rc.2'; namespaceId: string; workspaceId: string; accessEpoch: string;
  revision: number; generatedAt: string; coverage: Coverage[]; capabilities: Capability[];
};

const Ajv2020 = AjvModule.default;
const addFormats = formatsModule.default;
const ajv = new Ajv2020({ strictTypes: false, strictRequired: false });
addFormats(ajv);
const schema = JSON.parse(readFileSync(
  new URL('../../../../../reference/S1-RC02-05/schemas/protocol.json', import.meta.url), 'utf8',
));
const validSnapshot = ajv.compile<Snapshot>(schema);

function validate(snapshot: Snapshot): Snapshot {
  if (!validSnapshot(snapshot)) throw new SyncFault('invalid');
  return snapshot;
}

const mappedPhases = new Map([
  ['DESIGN', 'design'], ['BUILD', 'implementation'], ['QA', 'verification'],
  ['SHIP', 'release'], ['ACCEPT', 'acceptance'], ['DONE', 'closure'],
]);
const jobStates = new Map([
  ['RUNNING', { execution: 'active' }],
  ['SUCCESS', { execution: 'ended', outcome: 'success' }],
]);
const tableTypes = {
  demand: 'work.requirement', target: 'delivery.environment', job_run: 'delivery.deployment',
} as const;

const key = (...parts: (string | number)[]) => JSON.stringify(parts);
const idOf = (entity: Ref) => key(entity.namespaceId, entity.type, entity.id);
const instant = (value: string) => ({ kind: 'instant' as const, value });
const date = (value: string) => ({ kind: 'date', value, calendarRef: 'sim-calendar' });

function empty(): Fragment {
  return {entities: [], evidence: [], assertions: [], resolutions: [], events: [], relations: [], bindings: []};
}

export function mapSource(namespaceId: string, source: Source, cp: Checkpoint, rule: MappingVersion): Fragment {
  const fragment = empty();
  const localRows = new Map(cp.rows.map(row => [row.key, row]));
  const lastObservation = new Map(cp.audit.map(observation => [observation.entry.seq, observation]));
  const byDemand = new Map<string, Checkpoint['audit']>();
  for (const observation of cp.audit) {
    const { before, after } = observation.entry;
    if (after.table === 'demand' && (before?.table !== 'demand' || before.due !== after.due)) {
      const changes = byDemand.get(after.key) ?? [];
      changes.push(observation);
      byDemand.set(after.key, changes);
    }
  }
  const ref = (type: string, rawKey: string, owner = source.id): Ref => ({
    namespaceId, type, id: key(owner, rawKey),
  });
  const sourceRef = (type: string, externalId: string, revision: number): SourceRef => ({
    sourceInstanceId: source.id, resourceType: type, externalId, revision: String(revision),
  });
  const addEntity = (type: string, rawKey: string, raw: SourceRef, data: Record<string, unknown>, observedAt: string) => {
    const canonicalRef = ref(type, rawKey);
    const identity = { ...raw, resourceType: type, externalId: rawKey };
    if (type === tableTypes[raw.resourceType as keyof typeof tableTypes]) identity.resourceType = raw.resourceType;
    const proof = key(source.id, 'row', type, rawKey, raw.revision);
    fragment.entities.push({ref: canonicalRef, revision: raw.revision, sourceRefs: [raw], data});
    fragment.evidence.push({id: proof, source: raw, observedAt});
    fragment.bindings.push({
      id: key(source.id, 'binding', type, rawKey), canonicalRef, externalIdentity: identity,
      state: 'active', evidenceRefs: [proof],
    });
    return { canonicalRef, proof };
  };
  const fact = (subject: Ref, proof: string, property: string, value: unknown, observedAt: string, mapped = false) => {
    const id = key(subject.type, subject.id, property, proof);
    const policy = { subject, property, policyRef: 'sim03-source-authority', policyVersion: rule };
    if (value === undefined) {
      fragment.resolutions.push({...policy, state: 'unknown', selectedAssertions: []});
      return;
    }
    fragment.assertions.push({
      id, subject, property, value, observedAt, evidenceRefs: [proof], authority: 'enterprise',
      formation: mapped ? 'mapped' : 'observed',
      ...(mapped ? {ruleRef: 'sim03-state-map', ruleVersion: rule} : {}),
    });
    fragment.resolutions.push({...policy, state: 'resolved', value, selectedAssertions: [id]});
  };

  for (const row of cp.rows) {
    const type = tableTypes[row.table];
    const raw = sourceRef(row.table, row.key, row.rev);
    const observedAt = lastObservation.get(row.rev)?.observedAt ?? cp.at;
    if (row.table === 'target') {
      addEntity(type, row.key, raw, {title: row.name}, observedAt);
      continue;
    }
    if (row.table === 'demand') {
      const phase = mappedPhases.get(row.flow)
        ?? (rule === 'sim03-v2' && row.flow === 'REWORK_REVIEW' ? 'implementation' : undefined);
      const state = {
        sourceState: row.flow, phase, execution: phase && (row.flow === 'DONE' ? 'ended' : 'active'),
        completion: phase && (row.flow === 'DONE' ? 'complete' : 'not-complete'),
      };
      const { canonicalRef, proof } = addEntity(type, row.key, raw, {
        title: row.caption, displayId: row.key, state,
        completedAt: row.flow === 'DONE' && row.closed ? instant(row.closed) : undefined,
      }, observedAt);
      for (const [property, value] of Object.entries(state)) {
        fact(canonicalRef, proof, 'state.' + property, value, observedAt, property !== 'sourceState');
      }
      const changes = byDemand.get(row.key) ?? [];
      const initial = changes[0]?.entry;
      const plan = addEntity('schedule.milestone', row.key, raw, {
        subject: canonicalRef, semanticKey: 'delivery', currentPlan: date(row.due),
        originalPlan: initial?.before === null && initial.after.table === 'demand' ? date(initial.after.due) : undefined,
      }, observedAt);
      fact(plan.canonicalRef, plan.proof, 'currentPlan', date(row.due), observedAt);
      for (const { entry, observedAt: seen } of changes) {
        if (entry.before?.table !== 'demand' || entry.after.table !== 'demand') continue;
        addEntity('schedule.revision', row.key + ':' + entry.seq, sourceRef('audit', String(entry.seq), entry.seq), {
          subject: plan.canonicalRef, previous: date(entry.before.due), next: date(entry.after.due),
          effectiveAt: instant(entry.at),
        }, seen);
      }
      continue;
    }

    if (!source.demandSource || localRows.get(row.target)?.table !== 'target') throw new SyncFault('conflict');
    const state = {
      sourceState: row.result,
      ...jobStates.get(row.result),
      ...(row.invalidated ? { validity: 'revoked' } : {}),
    };
    const { canonicalRef, proof } = addEntity(type, row.key, raw, {
      title: row.name, subject: ref('work.requirement', row.ticket, source.demandSource),
      environmentRef: ref('delivery.environment', row.target), state,
      startedAt: row.start && instant(row.start), endedAt: row.end && instant(row.end),
    }, observedAt);
    for (const [property, value] of Object.entries(state)) {
      fact(canonicalRef, proof, 'state.' + property, value, observedAt, property !== 'sourceState');
    }
    for (const [kind, target] of [['reverts', row.rollback_of], ['retries', row.retry_of]] as const) {
      if (!target) continue;
      if (target === row.key || localRows.get(target)?.table !== 'job_run') throw new SyncFault('conflict');
      fragment.relations.push({
        id: key(source.id, kind, row.key, target), type: kind, from: canonicalRef, to: ref(type, target),
        sourceRefs: [raw], evidenceRefs: [proof],
      });
    }
  }

  for (const { entry, observedAt, arrival } of cp.audit) {
    const { seq, at, before, after } = entry;
    const changes = new Set<string>();
    if (before === null) changes.add('created');
    if (before?.table === 'demand' && after.table === 'demand') {
      if (before.due !== after.due) changes.add('rescheduled');
      if (before.flow !== after.flow) changes.add('state-changed');
    }
    if (before?.table === 'job_run' && after.table === 'job_run') {
      if (before.result !== after.result) changes.add('state-changed');
      if (Boolean(before.invalidated) !== Boolean(after.invalidated)) changes.add('result-invalidated');
    }
    for (const type of changes) {
      const raw = sourceRef('audit', String(seq), seq);
      const proof = key(source.id, 'audit', seq, type);
      fragment.evidence.push({ id: proof, source: raw, observedAt });
      fragment.events.push({
        id: key(source.id, 'event', seq, type), type, subject: ref(tableTypes[after.table], after.key),
        occurredAt: instant(at), observedAt, sourceRefs: [raw], evidenceRefs: [proof], detection: 'native',
        arrival, label: type,
      });
    }
  }
  // Normalize omitted optional values as the SQLite JSON representation does.
  return JSON.parse(JSON.stringify(fragment)) as Fragment;
}

export type SnapshotIdentity = Pick<Snapshot, 'namespaceId' | 'workspaceId' | 'accessEpoch' | 'revision' | 'generatedAt'>;

export function validateFragment(identity: SnapshotIdentity, fragment: Fragment): void {
  validate({protocolVersion: '1.0.0-rc.2', ...identity, ...fragment, coverage: [], capabilities: []});
}

function dataRefs(entity: Entity): Ref[] {
  return [entity.data.subject, entity.data.environmentRef].filter((value): value is Ref => Boolean(value));
}

export function snapshot(
  identity: SnapshotIdentity, fragments: Fragment[], coverage: Coverage[], capabilities: Capability[],
): Snapshot {
  let entities = fragments.flatMap(fragment => fragment.entities);
  // Cross-source grants can hide a referenced entity. Do not expose dependent records or their evidence.
  for (;;) {
    const visible = new Set(entities.map(entity => idOf(entity.ref)));
    const filtered = entities.filter(entity => dataRefs(entity).every(ref => visible.has(idOf(ref))));
    if (filtered.length === entities.length) break;
    entities = filtered;
  }
  const known = new Set(entities.map(entity => idOf(entity.ref)));
  const visible = (ref: Ref) => known.has(idOf(ref));
  const assertions = fragments.flatMap(fragment => fragment.assertions).filter(item => visible(item.subject));
  const resolutions = fragments.flatMap(fragment => fragment.resolutions).filter(item => visible(item.subject));
  const events = fragments.flatMap(fragment => fragment.events).filter(item => visible(item.subject));
  const relations = fragments.flatMap(fragment => fragment.relations).filter(item => visible(item.from) && visible(item.to));
  const bindings = fragments.flatMap(fragment => fragment.bindings).filter(item => visible(item.canonicalRef));
  const cited = new Set([...assertions, ...events, ...relations, ...bindings].flatMap(item => item.evidenceRefs));
  const evidence = fragments.flatMap(fragment => fragment.evidence).filter(item => cited.has(item.id));
  const assertionsById = new Map(assertions.map(item => [item.id, item]));
  const entityByRef = new Map(entities.map(item => [idOf(item.ref), item]));
  for (const resolution of resolutions) {
    const entity = entityByRef.get(idOf(resolution.subject));
    const field = resolution.property.startsWith('state.')
      ? (entity?.data.state as Record<string, unknown>)?.[resolution.property.slice(6)]
      : entity?.data[resolution.property];
    if (resolution.state === 'unknown') {
      if (field !== undefined || resolution.selectedAssertions.length > 0) throw new SyncFault('conflict');
      continue;
    }
    const selected = assertionsById.get(resolution.selectedAssertions[0]);
    if (!selected || JSON.stringify(selected.value) !== JSON.stringify(resolution.value)
      || JSON.stringify(field) !== JSON.stringify(resolution.value)) {
      throw new SyncFault('conflict');
    }
  }
  if (known.size !== entities.length || cited.size !== evidence.length) throw new SyncFault('conflict');
  return validate({
    protocolVersion: '1.0.0-rc.2', ...identity, entities, assertions, resolutions,
    events, relations, bindings, evidence, coverage, capabilities,
  });
}
