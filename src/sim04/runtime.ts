import { loopbackConnector, name, SyncFault, type ConnectorOptions, type CredentialProvider } from '../sim03/connector.ts';
import { snapshot, type Snapshot } from '../sim03/adapter.ts';
import { AdapterRuntime, type Access, type RuntimeSource, type SyncOptions, type SyncResult } from '../sim03/runtime.ts';
import { enterprises, materialize, collectionKey, verifySourceVersion, type Enterprise, type EnterpriseRow } from './rules.ts';

type Source = RuntimeSource & { enterprise: Enterprise; instanceId: string };
type View = {
  view: string;
  account: string;
  // Trusted host assigns a non-secret label for this exact acquisition scope.
  coverageScope: string;
  coverage: 'complete' | 'partial';
  follows?: readonly string[];
};
type Partition = Readonly<Record<string, View>>;
type Options = {
  dbPath: string;
  workspaceId: string;
  namespaceId: string;
  sources: readonly Source[];
  partitions: Readonly<Record<string, Partition>>;
  authorize: (scope: string) => Access | undefined;
  credentials: CredentialProvider;
  connectorOptions?: ConnectorOptions;
};
type Results = Record<string, SyncResult>;
type Run = { controller: AbortController; result: Promise<Results>; callers: number };
const runtimeVersion = 'sim04-workflow-1';

export class Sim04Runtime {
  private readonly runtime: AdapterRuntime<Source, EnterpriseRow>;
  private readonly authorize: Options['authorize'];
  private readonly pending = new Map<string, Run>();
  private readonly partitions = new Map<string, Map<string, View>>();

  constructor(options: Options) {
    const sources = new Map(options.sources.map(source => [source.id, source]));
    const approved = new Set(options.sources.map(source => source.instanceId));
    if (approved.size !== sources.size || sources.size !== options.sources.length) throw new SyncFault('invalid');
    for (const source of sources.values()) {
      if (!Object.hasOwn(enterprises, source.enterprise) || !name(source.instanceId)) throw new SyncFault('invalid');
    }
    const scopeOwners = new Set<string>();
    for (const [partition, values] of Object.entries(options.partitions)) {
      if (!name(partition)) throw new SyncFault('invalid');
      const views = new Map<string, View>();
      for (const [source, view] of Object.entries(values)) {
        const scopeKey = collectionKey(source, view.coverageScope);
        if (!sources.has(source) || !name(view.view) || !name(view.account) || !name(view.coverageScope)
          || scopeOwners.has(scopeKey)
          || !['complete', 'partial'].includes(view.coverage)
          || (view.follows !== undefined && !view.follows.every(name))) {
          throw new SyncFault('invalid');
        }
        scopeOwners.add(scopeKey);
        views.set(source, { ...view, follows: [...(view.follows ?? [])] });
      }
      this.partitions.set(partition, views);
    }
    const approvedView = (scope: string, source: string): View => {
      const view = this.partitions.get(scope)?.get(source);
      if (!view) throw new SyncFault('forbidden');
      return view;
    };
    const scopedOptions = optionsWithAccess(options, this.partitions);
    this.authorize = scopedOptions.authorize;
    this.runtime = new AdapterRuntime(scopedOptions, {
      version: runtimeVersion,
      storageDomain: 'sim04',
      identify: source => collectionKey(source.enterprise, source.instanceId, new URL(source.origin).origin),
      selection: (source, scope) => {
        const view = approvedView(scope, source.id);
        return collectionKey(view.view, view.account, view.coverage);
      },
      open: (source, scope, budgets) =>
        loopbackConnector({ ...source, kind: source.enterprise }, enterprises[source.enterprise].decode,
          budgets, { ...approvedView(scope, source.id), verifySourceVersion }),
      map: (namespace, source, cp) => materialize(namespace, source.id, source.enterprise, cp),
      describe: (source, scope) => ({
        key: collectionKey(source.instanceId, 'work.read', approvedView(scope, source.id).coverageScope),
        scope: collectionKey(source.instanceId, 'work', approvedView(scope, source.id).coverageScope),
        partial: approvedView(scope, source.id).coverage === 'partial',
        privateCursor: true,
      }),
    });
  }

  async sync(scope: string, options: SyncOptions = {}): Promise<Results> {
    const { signal } = options;
    if (signal?.aborted) return {};
    // Fault injection targets a single synthetic transaction attempt.
    if (options.beforeCommit) return this.runtime.sync(scope, options);
    const access = this.authorize(scope);
    if (!access) return {};
    const key = collectionKey(scope, access.epoch, ...[...access.sources].sort());
    let run = this.pending.get(key);
    if (!run || run.controller.signal.aborted) {
      const controller = new AbortController();
      const result = this.runtime.sync(scope, { signal: controller.signal }).finally(() => {
        if (this.pending.get(key)?.controller === controller) this.pending.delete(key);
      });
      run = { controller, result, callers: 0 };
      this.pending.set(key, run);
    }
    const ticket = run;
    ticket.callers++;
    const cancelled = Promise.withResolvers<Results>();
    const onAbort = () => cancelled.resolve({});
    signal?.addEventListener('abort', onAbort, { once: true });
    try {
      return await (signal ? Promise.race([ticket.result, cancelled.promise]) : ticket.result);
    } finally {
      signal?.removeEventListener('abort', onAbort);
      ticket.callers--;
      if (ticket.callers === 0 && this.pending.get(key) === ticket) ticket.controller.abort();
    }
  }

  query(scope: string) {
    return this.runtime.query(scope, { key: 'acquired' });
  }

  perception(scope: string) {
    return this.runtime.query(scope, { key: 'personal', select: current => this.personal(scope, current) });
  }

  private personal(scope: string, current: Snapshot): Snapshot {
    const ids = new Set<string>();
    const selected = new Set<string>();
    const views = this.partitions.get(scope);
    for (const entity of current.entities) {
      const source = entity.sourceRefs[0];
      const view = views?.get(source.sourceInstanceId);
      if (!view) continue;
      if (entity.ref.type === 'core.person' && view.account === source.externalId) ids.add(entity.ref.id);
      if (entity.ref.type !== 'core.person' && view.follows?.includes(source.externalId)) selected.add(entity.ref.id);
    }
    for (const edge of current.relations) {
      if (edge.type === 'responsible_for' && ids.has(edge.from.id)) selected.add(edge.to.id);
    }
    for (const edge of current.relations) {
      if (edge.type === 'belongs_to' && selected.has(edge.from.id)) selected.add(edge.to.id);
    }
    for (const id of ids) selected.add(id);
    const personalKey = (key: string) => collectionKey('personal', key);
    return snapshot(current, [{ ...current, entities: current.entities.filter(entity => selected.has(entity.ref.id)) }],
      current.coverage.map(item => ({
        ...item, scope: personalKey(item.scope), state: item.state === 'complete' ? 'partial' : item.state,
      })),
      current.capabilities.map(item => ({ ...item, key: personalKey(item.key), coverage: personalKey(item.coverage) })));
  }

  close() {
    for (const run of this.pending.values()) run.controller.abort();
    this.pending.clear();
    this.runtime.close();
  }
}

function optionsWithAccess(options: Options, partitions: ReadonlyMap<string, ReadonlyMap<string, View>>) {
  return {
    ...options,
    authorize(scope: string): Access | undefined {
      const configured = partitions.get(scope);
      if (!configured) return;
      try {
        const grant = options.authorize(scope);
        if (!grant || !name(grant.epoch)) return;
        return { epoch: grant.epoch, sources: new Set([...grant.sources].filter(source => configured.has(source))) };
      } catch {
        return;
      }
    },
  };
}
