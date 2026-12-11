import { decodeCanonicalSnapshot as decodeSnapshot } from '@worknerve/contracts/protocol';
import { openFoundationDatabase } from '../infrastructure/sqlite-foundation.ts';
import { createFoundationScope } from '../runtime/foundation-scope.ts';
import type { Owner, StructureReport } from '@worknerve/contracts/structure';
import type { ViewClient } from '@worknerve/contracts/view';
import { createRuntime, type AcquireResource } from '../runtime/index.ts';
import { bindRequirementReader, type RequirementAccess } from '../kernels/authorization/index.ts';
import type { RequirementSource } from '../domains/context/index.ts';
import { createViewClient, requestUnavailable } from '../capabilities/index.ts';
import { checkAvailability as checkIntegration, owner as integration } from '../domains/integration/index.ts';
import { checkAvailability as checkAdapter, owner as adapter } from '../domains/adapter/index.ts';
import { owner as context } from '../domains/context/index.ts';
import { checkAvailability as checkPerception, owner as perception } from '../domains/perception/index.ts';
import { checkAvailability as checkBinding, owner as binding } from '../domains/binding/index.ts';
import { checkAvailability as checkEvolution, owner as evolution } from '../domains/evolution/index.ts';
import { checkAvailability as checkData, owner as data } from '../kernels/data/index.ts';
import { checkAvailability as checkTransaction, owner as transaction } from '../kernels/transaction/index.ts';
import { owner as authorization } from '../kernels/authorization/index.ts';
import { checkAvailability as checkReactive, owner as reactive } from '../kernels/reactive/index.ts';
import { owner as infrastructure } from '../infrastructure/index.ts';

const owners: readonly Owner[] = [
  integration, adapter, context, perception, binding, evolution, data, transaction, authorization, reactive, infrastructure
];

const ownerAvailability = new Map<string, typeof requestUnavailable>([
  [integration.id, checkIntegration],
  [adapter.id, checkAdapter],
  [perception.id, checkPerception],
  [binding.id, checkBinding],
  [evolution.id, checkEvolution],
  [data.id, checkData],
  [transaction.id, checkTransaction],
  [reactive.id, checkReactive]
]);

export function createStructureProbe() {
  const runtime = createRuntime([]);
  return {
    start: () => { runtime.start(); },
    stop: () => { runtime.close(); },
    report(): StructureReport {
      return {
        lifecycle: runtime.generation() ? 'started' : 'stopped',
        availability: 'unavailable',
        owners: owners.map(owner => ({ ...owner }))
      };
    },
    request: requestUnavailable,
    probeOwner(id: string) {
      const checkAvailability = ownerAvailability.get(id);
      return checkAvailability ? checkAvailability() : { status: 'unsupported' as const };
    }
  };
}

/** Trusted bootstrap ports. The default assembly exposes no requirement access. */
export interface RuntimePorts {
  readonly access: RequirementAccess;
  readonly source: RequirementSource;
  readonly resources?: readonly AcquireResource[];
}

export function createWorkNerveRuntime(ports?: RuntimePorts) {
  const runtime = createRuntime(ports?.resources ?? []);
  return {
    start: runtime.start,
    close: runtime.close,
    openView(verifiedSubject: string): ViewClient {
      const mayRead = ports ? bindRequirementReader(ports.access, verifiedSubject) : () => false;
      return createViewClient(runtime.generation(), ports?.source, mayRead);
    }
  };
}

export interface ManagedRuntimeOptions {
  readonly ports?: RuntimePorts;
  readonly databasePath?: string;
}

export function decodeCanonicalSnapshot(wire: string, expected: Parameters<typeof decodeSnapshot>[1]) {
  let candidate: unknown;
  try {
    candidate = JSON.parse(wire);
  } catch {
    return { ok: false, error: { code: 'invalid-data' } } as const;
  }
  if (candidate && typeof candidate === 'object' && 'revision' in candidate &&
      !Number.isSafeInteger(candidate.revision)) {
    return { ok: false, error: { code: 'invalid-data' } } as const;
  }
  const decoded = decodeSnapshot(candidate, expected);
  return decoded.ok ? decoded : {
    ok: false, error: { code: decoded.failure === 'scope-mismatch' ? 'forbidden' : 'invalid-data' }
  } as const;
}

export function createManagedWorkNerveRuntime(options: ManagedRuntimeOptions = {}) {
  let unusable = false;

  function createOwner() {
    return createFoundationScope(() => {
      const runtime = createWorkNerveRuntime(options.ports);
      const store = options.databasePath === undefined ? undefined : openFoundationDatabase(options.databasePath);
      if (runtime.start() === 'started') return { runtime, store };
      if (runtime.close() !== 'closed') unusable = true;
      try {
        store?.close();
      } catch {
        unusable = true;
      }
      throw new Error('Could not start the WorkNerve runtime');
    }, ({ runtime, store }) => {
      try {
        if (runtime.close() !== 'closed') throw new Error('WorkNerve runtime cleanup did not finish');
      } finally {
        store?.close();
      }
    });
  }

  let owner: ReturnType<typeof createOwner> | undefined;
  let current: Awaited<ReturnType<ReturnType<typeof createOwner>['ready']>> | undefined;
  let closing: Promise<'closed' | 'unavailable'> | undefined;
  const unavailableView = createViewClient(undefined, undefined, () => false);

  function close(): Promise<'closed' | 'unavailable'> {
    if (closing) return closing;
    const previous = owner;
    if (!previous) return Promise.resolve(unusable ? 'unavailable' : 'closed');
    owner = undefined;
    current = undefined;
    closing = previous.close().then(
      () => 'closed' as const,
      () => {
        unusable = true;
        return 'unavailable' as const;
      }
    ).finally(() => { closing = undefined; });
    return closing;
  }

  return {
    async start(): Promise<'started' | 'unavailable'> {
      if (closing || unusable) return 'unavailable';
      const generation = owner ??= createOwner();
      try {
        const acquired = await generation.ready();
        if (owner !== generation) return 'unavailable';
        current = acquired;
        return 'started';
      } catch {
        if (owner === generation) await close();
        return 'unavailable';
      }
    },
    close,
    storageInfo: () => current?.store?.info,
    openView(verifiedSubject: string): ViewClient {
      const generation = owner;
      if (!generation || !current) return unavailableView;
      const view = current.runtime.openView(verifiedSubject);
      return {
        async query(request, signal) {
          if (owner !== generation) return requestUnavailable();
          if (signal?.aborted) return { status: 'cancelled' };
          try {
            const result = await generation.run((_, interrupted) => view.query(request, interrupted), signal);
            if (owner !== generation) return requestUnavailable();
            return signal?.aborted ? { status: 'cancelled' } : result;
          } catch {
            return owner === generation && signal?.aborted ? { status: 'cancelled' } : requestUnavailable();
          }
        },
        onClose: listener => view.onClose(listener)
      };
    }
  };
}
