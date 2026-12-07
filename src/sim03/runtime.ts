import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import {
  connector, name, SyncFault, type Checkpoint, type ConnectorOptions,
  type CredentialProvider, type Fault, type Source, type RawRow, type SourceRow,
} from './connector.ts';
import {
  mapSource, snapshot, validateFragment, type Coverage, type CoverageState, type Fragment,
  type MappingVersion, type Snapshot,
} from './adapter.ts';

export type Access = { epoch: string; sources: ReadonlySet<string> };
type RuntimeOptions<Input extends RuntimeSource = Source> = {
  dbPath: string;
  namespaceId: string;
  workspaceId: string;
  sources: readonly Input[];
  authorize: (scope: string) => Access | undefined;
  credentials: CredentialProvider;
  connectorOptions?: ConnectorOptions;
};
export type SyncOptions = {
  signal?: AbortSignal;
  beforeCommit?: (source: string) => void;
};
export type SyncResult = {
  state: 'ready' | 'stale' | 'blocked';
  code?: Fault | 'commit-failed';
  cursor?: number;
  historyIncomplete?: boolean;
};
type Stored = {
  epoch: string; generation: number; identity: string; rule: string;
  cursor: number; at: string; checkpoint: string; projection: string;
};
type Status = { result: SyncResult; epoch: string };
export type RuntimeSource = Pick<Source, 'id' | 'origin' | 'credentialRef'>;
type BoundSource<Input> = { source: Input; identity: string };
type SnapshotView = { key: string; select?(snapshot: Snapshot): Snapshot };
type RuntimeAdapter<Input extends RuntimeSource, Row extends SourceRow> = {
  version: string;
  storageDomain?: string;
  identify(source: Input): string;
  selection?(source: Input, scope: string): string;
  open(source: Input, scope: string, options?: ConnectorOptions): (
    token: string, previous?: Checkpoint<Row>, signal?: AbortSignal,
  ) => Promise<Checkpoint<Row>>;
  map(namespace: string, source: Input, cp: Checkpoint<Row>, scope: string): Fragment;
  describe?(source: Input, scope: string): { scope: string; key: string; partial: boolean; privateCursor: boolean };
};

function scopeKey(scope: string, source: string) {
  return JSON.stringify([scope, source]);
}

function faultCode(error: unknown): SyncResult['code'] {
  return error instanceof SyncFault ? error.code : 'commit-failed';
}

export class AdapterRuntime<Input extends RuntimeSource, Row extends SourceRow> {
  private readonly db: DatabaseSync;
  private readonly options: RuntimeOptions<Input>;
  private readonly sources: BoundSource<Input>[];
  private readonly adapter: RuntimeAdapter<Input, Row>;
  private readonly inFlight = new Map<string, AbortController>();
  private readonly verified = new Map<string, {epoch: string; generation: number}>();
  private readonly status = new Map<string, Status>();
  private closed = false;

  constructor(options: RuntimeOptions<Input>, adapter: RuntimeAdapter<Input, Row>) {
    if (!name(options.namespaceId) || !name(options.workspaceId)) throw new SyncFault('invalid');
    this.options = { ...options };
    this.adapter = adapter;
    const known = new Set(options.sources.map(source => source.id));
    if (known.size !== options.sources.length || !known.size || known.size > 20) throw new SyncFault('invalid');
    this.sources = options.sources.map(input => {
      const source = { ...input };
      if (!name(source.id) || !name(source.credentialRef)) throw new SyncFault('invalid');
      return { source, identity: adapter.identify(source) };
    });

    this.db = new DatabaseSync(options.dbPath);
    try {
      this.db.exec(`
        PRAGMA busy_timeout = 1000;
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS sim03_counter (
          workspace TEXT NOT NULL, scope TEXT NOT NULL, revision INTEGER NOT NULL,
          PRIMARY KEY (workspace, scope)
        ) STRICT;
        CREATE TABLE IF NOT EXISTS sim03_checkpoint (
          workspace TEXT NOT NULL, scope TEXT NOT NULL, source TEXT NOT NULL, epoch TEXT NOT NULL,
          generation INTEGER NOT NULL, identity TEXT NOT NULL, rule TEXT NOT NULL,
          cursor INTEGER NOT NULL, at TEXT NOT NULL,
          checkpoint TEXT NOT NULL, projection TEXT NOT NULL,
          PRIMARY KEY (workspace, scope, source)
        ) STRICT;
      `);
      if (adapter.storageDomain) {
        this.db.exec(`
          CREATE TABLE IF NOT EXISTS adapter_snapshot_revision (
            workspace TEXT NOT NULL, scope TEXT NOT NULL, view TEXT NOT NULL,
            digest TEXT NOT NULL, revision INTEGER NOT NULL,
            PRIMARY KEY (workspace, scope, view)
          ) STRICT;
        `);
      }
    } catch (error) {
      this.db.close();
      throw error;
    }
  }

  private get workspaceKey() {
    const parts = [this.options.namespaceId, this.options.workspaceId];
    if (this.adapter.storageDomain) parts.unshift(this.adapter.storageDomain);
    return JSON.stringify(parts);
  }

  private access(scope: string): Access | undefined {
    if (this.closed || !name(scope)) return undefined;
    try {
      const access = this.options.authorize(scope);
      if (!access || !name(access.epoch)) return undefined;
      return { epoch: access.epoch, sources: new Set(access.sources) };
    } catch {
      return undefined;
    }
  }

  private stored(scope: string, source: string): Stored | undefined {
    return this.db.prepare(`
      SELECT epoch, generation, identity, rule, cursor, at, checkpoint, projection
        FROM sim03_checkpoint WHERE workspace = ? AND scope = ? AND source = ?
    `).get(this.workspaceKey, scope, source) as Stored | undefined;
  }

  private identity(entry: BoundSource<Input>, scope: string): string {
    const selection = this.adapter.selection?.(entry.source, scope);
    return selection === undefined ? entry.identity : JSON.stringify([entry.identity, selection]);
  }

  private allowed(scope: string, expected: string, source: string, signal: AbortSignal) {
    if (signal.aborted) throw new SyncFault('cancelled');
    const current = this.access(scope);
    if (current?.epoch !== expected || !current.sources.has(source)) throw new SyncFault('access-changed');
  }

  private nextRevision(scope: string): number {
    const row = this.db.prepare(`
      INSERT INTO sim03_counter (workspace, scope, revision) VALUES (?, ?, 1)
      ON CONFLICT (workspace, scope) DO UPDATE SET revision = revision + 1
      RETURNING revision
    `).get(this.workspaceKey, scope);
    return Number(row?.revision);
  }

  private commit(
    scope: string, entry: BoundSource<Input>, epoch: string, cp: Checkpoint<Row>, fragment: Fragment,
    previousGeneration: number | undefined, signal: AbortSignal, beforeCommit?: SyncOptions['beforeCommit'],
  ): number {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const source = entry.source.id;
      if (this.stored(scope, source)?.generation !== previousGeneration) throw new SyncFault('conflict');
      const generation = this.nextRevision(scope);
      this.db.prepare(`
        INSERT INTO sim03_checkpoint
          (workspace, scope, source, epoch, generation, identity, rule, cursor, at, checkpoint, projection)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT (workspace, scope, source) DO UPDATE SET
          epoch = excluded.epoch, generation = excluded.generation, identity = excluded.identity,
          rule = excluded.rule, cursor = excluded.cursor, at = excluded.at,
          checkpoint = excluded.checkpoint, projection = excluded.projection
      `).run(this.workspaceKey, scope, source, epoch, generation, this.identity(entry, scope), this.adapter.version,
        cp.upper, cp.at, JSON.stringify(cp), JSON.stringify(fragment));
      beforeCommit?.(source);
      this.allowed(scope, epoch, source, signal);
      this.db.exec('COMMIT');
      return generation;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  private async syncSource(scope: string, access: Access, entry: BoundSource<Input>, options: SyncOptions): Promise<SyncResult> {
    const { source } = entry;
    const id = scopeKey(scope, source.id);
    this.inFlight.get(id)?.abort();
    const controller = new AbortController();
    this.inFlight.set(id, controller);
    const signal = options.signal ? AbortSignal.any([controller.signal, options.signal]) : controller.signal;
    let prior: Stored | undefined;
    try {
      this.allowed(scope, access.epoch, source.id, signal);
      prior = this.stored(scope, source.id);
      const previous = prior?.epoch === access.epoch && prior.identity === this.identity(entry, scope)
        ? JSON.parse(prior.checkpoint) as Checkpoint<Row> : undefined;
      let token: string | undefined;
      try {
        token = await this.options.credentials(scope, source.credentialRef);
      } catch {
        throw new SyncFault('unauthorized');
      }
      this.allowed(scope, access.epoch, source.id, signal);
      if (!token) throw new SyncFault('unauthorized');
      const read = this.adapter.open(source, scope, this.options.connectorOptions);
      const cp = await read(token, previous, signal);
      this.allowed(scope, access.epoch, source.id, signal);
      const data = this.adapter.map(this.options.namespaceId, source, cp, scope);
      validateFragment({
        namespaceId: this.options.namespaceId, workspaceId: this.options.workspaceId,
        accessEpoch: access.epoch, revision: 0, generatedAt: cp.at,
      }, data);
      const rawUnchanged = previous && cp.upper === previous.upper && cp.historyIncomplete === previous.historyIncomplete;
      const unchanged = rawUnchanged && prior?.rule === this.adapter.version ? prior : undefined;
      if (unchanged && this.stored(scope, source.id)?.generation !== unchanged.generation) throw new SyncFault('conflict');
      const generation = unchanged ? unchanged.generation : this.commit(scope, entry, access.epoch, cp, data,
        prior?.generation, signal, options.beforeCommit);
      this.verified.set(id, {epoch: access.epoch, generation});
      const result: SyncResult = { state: 'ready', cursor: cp.upper, historyIncomplete: cp.historyIncomplete };
      this.status.set(id, {result, epoch: access.epoch});
      return result;
    } catch (error) {
      const code = faultCode(error);
      const denial = code === 'unauthorized' || code === 'forbidden';
      const result: SyncResult = denial || code === 'access-changed'
        ? { state: 'blocked', code }
        : { state: 'stale', code };
      // An obsolete request cannot make a newer lease stale or accessible.
      if (this.inFlight.get(id) !== controller || this.closed) return result;
      if (denial) this.verified.delete(id);
      const verified = this.verified.get(id);
      if (!denial && prior && verified?.epoch === access.epoch && verified.generation === prior.generation) {
        result.cursor = prior.cursor;
      }
      this.status.set(id, { result, epoch: access.epoch });
      return result;
    } finally {
      if (this.inFlight.get(id) === controller) this.inFlight.delete(id);
    }
  }

  async sync(scope: string, options: SyncOptions = {}): Promise<Record<string, SyncResult>> {
    const access = this.access(scope);
    if (!access) return {};
    const enabled = this.sources.filter(entry => access.sources.has(entry.source.id));
    const results = await Promise.all(enabled.map(async entry => [
      entry.source.id, await this.syncSource(scope, access, entry, options),
    ] as const));
    const current = this.access(scope);
    if (current?.epoch !== access.epoch) return {};
    return Object.fromEntries(results.filter(([source]) => current.sources.has(source)));
  }

  query(scope: string, view?: SnapshotView): Snapshot | undefined {
    const access = this.access(scope);
    if (!access) return undefined;
    if (!view) return this.buildSnapshot(scope, access);

    // Version the same authorized database image that we are about to return.
    // Runtime source generations and checkpoint sequences are private.
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const acquired = this.buildSnapshot(scope, access);
      const result = view.select ? view.select(acquired) : acquired;
      const digest = createHash('sha256').update(JSON.stringify({ ...result, revision: 0 })).digest('hex');
      const key = [this.workspaceKey, scope, view.key] as const;
      const row = this.db.prepare(`
        INSERT INTO adapter_snapshot_revision (workspace, scope, view, digest, revision)
        VALUES (?, ?, ?, ?, COALESCE((
          SELECT revision FROM sim03_counter WHERE workspace = ? AND scope = ?
        ), 0) + 1)
        ON CONFLICT (workspace, scope, view) DO UPDATE SET
          revision = revision + 1, digest = excluded.digest
        WHERE digest <> excluded.digest
        RETURNING revision
      `).get(...key, digest, this.workspaceKey, scope) ?? this.db.prepare(`
        SELECT revision FROM adapter_snapshot_revision WHERE workspace = ? AND scope = ? AND view = ?
      `).get(...key);
      const revision = Number(row?.revision);
      if (!Number.isSafeInteger(revision)) throw new SyncFault('invalid');
      const current = this.access(scope);
      if (current?.epoch !== access.epoch || current.sources.size !== access.sources.size
        || [...access.sources].some(source => !current.sources.has(source))) {
        this.db.exec('ROLLBACK');
        return undefined;
      }
      this.db.exec('COMMIT');
      return { ...result, revision };
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  private buildSnapshot(scope: string, access: Access): Snapshot {
    const coverage: Coverage[] = [];
    const capabilities: Snapshot['capabilities'] = [];
    const fragments: Fragment[] = [];
    let revision = 0;
    let generatedAt = '1970-01-01T00:00:00Z';
    for (const entry of this.sources) {
      const { source } = entry;
      if (!access.sources.has(source.id)) continue;
      const description = this.adapter.describe?.(source, scope);
      const id = scopeKey(scope, source.id);
      const status = this.status.get(id);
      const result = status?.epoch === access.epoch ? status.result : undefined;
      const verified = this.verified.get(id);
      let state: CoverageState = 'unknown';
      let cursor: string | undefined;
      if (result?.state === 'blocked') {
        state = 'forbidden';
      } else if (verified?.epoch === access.epoch) {
        const row = this.stored(scope, source.id);
        if (row?.epoch === access.epoch && row.identity === this.identity(entry, scope) && row.rule === this.adapter.version
          && row.generation === verified.generation) {
          fragments.push(JSON.parse(row.projection) as Fragment);
          state = result?.state === 'ready' && !result.historyIncomplete && !description?.partial ? 'complete' : 'partial';
          cursor = String(row.cursor);
          revision = Math.max(revision, row.generation);
          if (Date.parse(row.at) > Date.parse(generatedAt)) generatedAt = row.at;
        }
      } else if (result?.state === 'stale') {
        state = 'error';
      }
      coverage.push({sourceInstanceId: source.id, scope: description?.scope ?? 'all', state, ...(cursor === undefined || description?.privateCursor ? {} : {cursor})});
      const healthy = result?.state === 'ready' && cursor !== undefined;
      capabilities.push({
        key: description?.key ?? source.id + '.read', platform: result?.code === 'version' ? 'unknown' : 'supported',
        access: state === 'forbidden' ? 'denied' : cursor !== undefined ? 'allowed' : 'unknown',
        implementation: 'ready', health: state === 'complete' || (description && healthy) ? 'ready' : state === 'partial' ? 'stale'
          : state === 'error' ? 'error' : 'unknown', coverage: description?.scope ?? state,
      });
    }
    return snapshot({
      namespaceId: this.options.namespaceId, workspaceId: this.options.workspaceId,
      accessEpoch: access.epoch, revision, generatedAt,
    }, fragments, coverage, capabilities);
  }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    for (const controller of this.inFlight.values()) controller.abort();
    this.db.close();
  }
}

export class Sim03Runtime extends AdapterRuntime<Source, RawRow> {
  constructor(options: RuntimeOptions & { mappingVersion?: MappingVersion }) {
    const version = options.mappingVersion ?? 'sim03-v1';
    if (version !== 'sim03-v1' && version !== 'sim03-v2') throw new SyncFault('invalid');
    const readers = new Map(options.sources.map(source => {
      const related = options.sources.find(candidate => candidate.id === source.demandSource);
      if ((source.kind !== 'demand' && source.kind !== 'pipeline')
        || source.kind === 'pipeline' && related?.kind !== 'demand') throw new SyncFault('invalid');
      return [source.id, connector(source, options.connectorOptions)] as const;
    }));
    super(options, {
      version,
      identify: source => JSON.stringify([source.kind, new URL(source.origin).origin, source.demandSource]),
      open: source => readers.get(source.id)!,
      map: (namespace, source, cp) => mapSource(namespace, source, cp, version),
    });
  }
}
