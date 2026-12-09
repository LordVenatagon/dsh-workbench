import { createStructureProbe } from '@worknerve/core/structure';

// Developer-only entry; not a native DSH plugin registration or supervisor.
export function createBackendStructureProbe() {
  return createStructureProbe();
}
