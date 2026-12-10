import type { Owner, StructureReport } from '@worknerve/contracts/structure';
import type { ViewClient } from '@worknerve/contracts/view';
import { createRuntime, type AcquireResource } from '../runtime/index.ts';
import { bindRequirementReader, type RequirementAccess } from '../kernels/authorization/index.ts';
import type { RequirementSource } from '../domains/context/index.ts';
import { createViewClient, requestUnavailable } from '../capabilities/index.ts';
import { owner as integration } from '../domains/integration/index.ts';
import { owner as adapter } from '../domains/adapter/index.ts';
import { owner as context } from '../domains/context/index.ts';
import { owner as perception } from '../domains/perception/index.ts';
import { owner as binding } from '../domains/binding/index.ts';
import { owner as evolution } from '../domains/evolution/index.ts';
import { owner as data } from '../kernels/data/index.ts';
import { owner as transaction } from '../kernels/transaction/index.ts';
import { owner as authorization } from '../kernels/authorization/index.ts';
import { owner as reactive } from '../kernels/reactive/index.ts';
import { owner as infrastructure } from '../infrastructure/index.ts';

const owners: readonly Owner[] = [
  integration, adapter, context, perception, binding, evolution, data, transaction, authorization, reactive, infrastructure
];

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
    request: requestUnavailable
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
