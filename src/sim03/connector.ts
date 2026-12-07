import { setTimeout as sleep } from 'node:timers/promises';

export type SourceKind = 'demand' | 'pipeline';

type RowIdentity = { key: string; rev: number };
export type SourceRow = RowIdentity & { table: string };
export type Demand = RowIdentity & {
  table: 'demand';
  caption: string;
  flow: string;
  due: string;
  closed?: string;
};
export type Target = RowIdentity & { table: 'target'; name: string };
export type Job = RowIdentity & {
  table: 'job_run';
  name: string;
  ticket: string;
  target: string;
  result: string;
  app?: string;
  start?: string;
  end?: string;
  invalidated?: boolean;
  rollback_of?: string;
  retry_of?: string;
};
export type RawRow = Demand | Target | Job;
export type Audit<Row extends SourceRow = RawRow> = { seq: number; at: string; before: Row | null; after: Row };
export type Observation<Row extends SourceRow = RawRow> = {
  entry: Audit<Row>;
  observedAt: string;
  arrival: 'live' | 'backfill';
};
export type Checkpoint<Row extends SourceRow = RawRow> = {
  upper: number;
  at: string;
  rows: Row[];
  audit: Observation<Row>[];
  historyIncomplete: boolean;
};

export type Source = {
  id: string;
  kind: SourceKind;
  origin: string;
  credentialRef: string;
  demandSource?: string;
};
export type CredentialProvider = (scope: string, reference: string) => Promise<string | undefined>;

export type Fault = 'unauthorized' | 'forbidden' | 'limited' | 'unavailable' | 'timeout'
  | 'cancelled' | 'snapshot-expired' | 'audit-gap' | 'conflict' | 'invalid' | 'version'
  | 'access-changed';
export class SyncFault extends Error {
  readonly code: Fault;

  constructor(code: Fault) {
    super(code);
    this.code = code;
  }
}

export type ConnectorOptions = {
  timeoutMs?: number;
  retries?: number;
  retryBudgetMs?: number;
};

type Manifest = {
  snapshot: string;
  upper: number;
  at: string;
  auditFloor: number;
};

const MAX_PAGES = 100;
const MAX_RECORDS = 10_000;
const MAX_BODY = 256 * 1024;

function valid(condition: unknown, fault: Fault = 'invalid'): asserts condition {
  if (!condition) throw new SyncFault(fault);
}

function object(input: unknown): Record<string, unknown> {
  valid(input && typeof input === 'object' && !Array.isArray(input));
  return input as Record<string, unknown>;
}

function integer(input: unknown, minimum = 0): input is number {
  return typeof input === 'number' && Number.isSafeInteger(input) && input >= minimum;
}

export function name(input: unknown): input is string {
  return typeof input === 'string' && /^[A-Za-z0-9_-]{1,100}$/.test(input);
}

function nonempty(input: unknown): input is string {
  return typeof input === 'string' && input.length > 0 && input.length <= 512;
}

function day(input: unknown): input is string {
  if (typeof input !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(input)) return false;
  const parsed = new Date(input + 'T00:00:00.000Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === input;
}

function instant(input: unknown): input is string {
  return typeof input === 'string' && day(input.slice(0, 10))
    && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/.test(input)
    && Number.isFinite(Date.parse(input));
}

function rawRow(input: unknown, kind: SourceKind): RawRow {
  const row = object(input);
  valid(name(row.key) && integer(row.rev, 1));
  const identity = { key: row.key, rev: row.rev };
  // Copy only the contract fields. Raw JSON cannot introduce property names into the Store.
  if (kind === 'demand' && row.table === 'demand') {
    valid(nonempty(row.caption) && nonempty(row.flow) && day(row.due));
    valid(row.closed === undefined || instant(row.closed));
    return { ...identity, table: 'demand', caption: row.caption, flow: row.flow, due: row.due, closed: row.closed };
  }
  if (kind === 'pipeline' && row.table === 'target') {
    valid(nonempty(row.name));
    return { ...identity, table: 'target', name: row.name };
  }
  valid(kind === 'pipeline' && row.table === 'job_run');
  valid(nonempty(row.name) && name(row.ticket) && name(row.target) && nonempty(row.result));
  valid(row.app === undefined || name(row.app));
  valid(row.start === undefined || instant(row.start));
  valid(row.end === undefined || instant(row.end));
  valid(!row.start || !row.end || Date.parse(row.start) <= Date.parse(row.end));
  valid(row.invalidated === undefined || typeof row.invalidated === 'boolean');
  valid(row.rollback_of === undefined || name(row.rollback_of));
  valid(row.retry_of === undefined || name(row.retry_of));
  return {
    ...identity, table: 'job_run', name: row.name, ticket: row.ticket, target: row.target, result: row.result,
    app: row.app, start: row.start, end: row.end, invalidated: row.invalidated,
    rollback_of: row.rollback_of, retry_of: row.retry_of,
  };
}

function auditRow<Row extends SourceRow>(input: unknown, decode: (input: unknown) => Row): Audit<Row> {
  const row = object(input);
  valid(integer(row.seq, 1) && instant(row.at));
  const before = row.before === null ? null : decode(row.before);
  const after = decode(row.after);
  valid(after.rev === row.seq, 'conflict');
  valid(!before || (before.key === after.key && before.table === after.table && before.rev < after.rev), 'conflict');
  return { seq: row.seq, at: row.at, before, after };
}

function sameRow(a: SourceRow | null | undefined, b: SourceRow | null | undefined): boolean {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}

function reconcile<Row extends SourceRow>(
  previous: Checkpoint<Row> | undefined, rows: Row[], audit: Audit<Row>[], floor: number, upper: number, at: string,
  verifySourceVersion?: (earlier: Row, later: Row) => void,
): Checkpoint<Row> {
  const old = new Map(previous?.rows.map(row => [row.key, row]));
  const inventory = new Map(rows.map(row => [row.key, row]));
  valid(inventory.size === rows.length && rows.every(row => row.rev <= upper), 'conflict');
  valid(!previous || upper >= previous.upper, 'conflict');
  for (const [key, earlier] of old) {
    const current = inventory.get(key);
    valid(current && current.table === earlier.table && current.rev >= earlier.rev, 'conflict');
    if (current.rev === earlier.rev) valid(sameRow(current, earlier), 'conflict');
    verifySourceVersion?.(earlier, current);
  }

  const cursor = previous?.upper ?? 0;
  const missingPrefix = cursor < floor - 1;
  let sequence = Math.max(cursor, floor - 1);
  let auditTime = previous?.audit.at(-1)?.entry.at;
  const reconstructed = missingPrefix ? new Map<string, Row>() : new Map(old);
  for (const entry of audit) {
    valid(entry.seq === ++sequence && entry.seq <= upper, 'audit-gap');
    valid(Date.parse(entry.at) <= Date.parse(at) && (!auditTime || Date.parse(entry.at) >= Date.parse(auditTime)), 'conflict');
    auditTime = entry.at;
    if (entry.before) verifySourceVersion?.(entry.before, entry.after);
    if (!missingPrefix || reconstructed.has(entry.after.key)) {
      valid(sameRow(entry.before, reconstructed.get(entry.after.key)), 'conflict');
    } else {
      const known = old.get(entry.after.key);
      const before = entry.before;
      if (known) {
        // An unseen change can only follow the last complete inventory checkpoint.
        valid(before && (before.rev > cursor || sameRow(before, known)), 'conflict');
        verifySourceVersion?.(known, before);
      }
      if (before) valid(before.rev < floor, 'audit-gap');
    }
    reconstructed.set(entry.after.key, entry.after);
  }
  valid(sequence === upper, 'audit-gap');
  if (!missingPrefix) valid(reconstructed.size === inventory.size, 'conflict');
  for (const [key, history] of reconstructed) valid(sameRow(history, inventory.get(key)), 'conflict');
  if (missingPrefix) {
    for (const row of rows) valid(row.rev < floor || reconstructed.has(row.key), 'audit-gap');
  }
  const observations: Observation<Row>[] = audit.map(entry => ({
    entry, observedAt: at, arrival: previous && !missingPrefix ? 'live' : 'backfill',
  }));
  const history = [...(previous?.audit ?? []), ...observations];
  valid(history.length <= MAX_RECORDS);
  return { upper, at, rows, audit: history, historyIncomplete: Boolean(previous?.historyIncomplete || missingPrefix) };
}

function originOf(source: Pick<Source, 'origin'>): URL {
  const origin = new URL(source.origin);
  valid(origin.protocol === 'http:' && origin.hostname === '127.0.0.1' && origin.port
    && origin.pathname === '/' && !origin.username && !origin.password && !origin.search && !origin.hash);
  return origin;
}

function delayFor(header: string | null, attempt: number): number {
  if (!header) return 25 * 2 ** attempt;
  if (/^\d+$/.test(header)) return Number(header) * 1000;
  const until = Date.parse(header);
  return Number.isFinite(until) ? Math.max(0, until - Date.now()) : 25 * 2 ** attempt;
}

const statusFault: Partial<Record<number, Fault>> = {
  401: 'unauthorized', 403: 'forbidden', 429: 'limited', 503: 'unavailable',
  409: 'snapshot-expired', 410: 'snapshot-expired',
};

async function payload(response: Response): Promise<unknown> {
  const mime = response.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase();
  if (mime !== 'application/json' || !response.body || Number(response.headers.get('Content-Length')) > MAX_BODY) {
    await response.body?.cancel().catch(() => {});
    throw new SyncFault('invalid');
  }
  const reader = response.body.getReader();
  const bytes: Uint8Array[] = [];
  let length = 0;
  try {
    for (;;) {
      const part = await reader.read();
      if (part.done) break;
      length += part.value.byteLength;
      valid(length <= MAX_BODY);
      bytes.push(part.value);
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
  try {
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(bytes)));
  } catch {
    throw new SyncFault('invalid');
  }
}

export function connector(source: Source, options: ConnectorOptions = {}) {
  return loopbackConnector(source, input => rawRow(input, source.kind), options);
}

export function loopbackConnector<Row extends SourceRow>(
  source: Pick<Source, 'id' | 'origin'> & { kind: string },
  decode: (input: unknown) => Row,
  options: ConnectorOptions = {},
  selection?: { view: string; account: string; verifySourceVersion?: (earlier: Row, later: Row) => void },
) {
  const view = selection?.view;
  valid(name(source.id) && (!selection || (name(selection.view) && name(selection.account))));
  const origin = originOf(source);
  const { timeoutMs = 1500, retries = 2, retryBudgetMs = 2000 } = options;
  valid(integer(timeoutMs, 1) && timeoutMs <= 30_000 && integer(retries) && retries <= 3
    && integer(retryBudgetMs) && retryBudgetMs <= 10_000);

  async function request(path: string, token: string, signal?: AbortSignal): Promise<unknown> {
    let budget = retryBudgetMs;
    for (let attempt = 0; ; attempt++) {
      if (signal?.aborted) throw new SyncFault('cancelled');
      const timeout = AbortSignal.timeout(timeoutMs);
      const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;
      let fault: Fault;
      let delay = delayFor(null, attempt);
      try {
        const response = await fetch(new URL(path, origin), {
          headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
          signal: combined,
          redirect: 'manual',
        });
        if (response.ok) return await payload(response);
        fault = statusFault[response.status] ?? 'invalid';
        delay = delayFor(response.headers.get('Retry-After'), attempt);
        await response.body?.cancel().catch(() => {});
      } catch (error) {
        if (error instanceof SyncFault) throw error;
        if (signal?.aborted) throw new SyncFault('cancelled');
        fault = timeout.aborted ? 'timeout' : 'unavailable';
      }
      if (signal?.aborted) throw new SyncFault('cancelled');
      if (!['limited', 'unavailable', 'timeout'].includes(fault) || attempt >= retries || delay > budget) {
        throw new SyncFault(fault);
      }
      budget -= delay;
      await sleep(delay, undefined, { signal }).catch(() => { throw new SyncFault('cancelled'); });
    }
  }

  async function manifest(token: string, signal?: AbortSignal): Promise<Manifest> {
    const query = view === undefined ? '' : '?' + new URLSearchParams({view});
    const m = object(await request('/v1/manifest' + query, token, signal));
    valid(m.version === '1', 'version');
    valid(m.source === source.id && m.kind === source.kind, 'conflict');
    valid(!selection || (m.view === view && m.account === selection.account), 'forbidden');
    valid(name(m.snapshot) && integer(m.upper) && integer(m.auditFloor, 1)
      && m.auditFloor <= m.upper + 1 && instant(m.at));
    return { snapshot: m.snapshot, upper: m.upper, auditFloor: m.auditFloor, at: m.at };
  }

  async function pages(path: '/v1/items' | '/v1/audit', token: string, m: Manifest, after: number, signal?: AbortSignal) {
    let offset = 0;
    const entries: unknown[] = [];
    for (let page = 0; page < MAX_PAGES; page++) {
      const query = new URLSearchParams({ snapshot: m.snapshot, offset: String(offset) });
      if (view !== undefined) query.set('view', view);
      if (path === '/v1/audit') query.set('after', String(after));
      const response = object(await request(path + '?' + query, token, signal));
      valid(response.snapshot === m.snapshot && response.offset === offset
        && (view === undefined || response.view === view), 'conflict');
      valid(Array.isArray(response.entries) && entries.length + response.entries.length <= MAX_RECORDS);
      entries.push(...response.entries);
      if (response.next === null) return entries;
      valid(integer(response.next, 1) && response.entries.length > 0 && response.next === entries.length);
      offset = response.next;
    }
    throw new SyncFault('invalid');
  }

  return async function read(token: string, previous?: Checkpoint<Row>, signal?: AbortSignal): Promise<Checkpoint<Row>> {
    valid(/^[A-Za-z0-9._~-]{1,512}$/.test(token), 'unauthorized');
    for (let attempt = 0; ; attempt++) {
      try {
        const m = await manifest(token, signal);
        const rows = (await pages('/v1/items', token, m, 0, signal)).map(decode);
        const after = Math.max(previous?.upper ?? 0, m.auditFloor - 1);
        const audit = (await pages('/v1/audit', token, m, after, signal)).map(row => auditRow(row, decode));
        return reconcile(previous, rows, audit, m.auditFloor, m.upper, m.at, selection?.verifySourceVersion);
      } catch (error) {
        if (!(error instanceof SyncFault) || error.code !== 'snapshot-expired' || attempt > 0) throw error;
      }
    }
  };
}
