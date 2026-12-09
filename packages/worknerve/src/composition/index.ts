import type { Owner, StructureReport } from '@worknerve/contracts/structure';
import { createProbeLifecycle } from '../runtime/index.ts';
import { requestUnavailable } from '../capabilities/index.ts';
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
  const lifecycle = createProbeLifecycle();
  return {
    start: lifecycle.start,
    stop: lifecycle.stop,
    report(): StructureReport {
      return {
        lifecycle: lifecycle.state(),
        availability: 'unavailable',
        owners: owners.map(owner => ({ ...owner }))
      };
    },
    request: requestUnavailable
  };
}
