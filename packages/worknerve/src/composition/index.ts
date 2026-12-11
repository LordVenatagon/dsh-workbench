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
