import { createStructureProbe, createWorkNerveRuntime, type RuntimePorts } from '@worknerve/core/structure';

export function createBackendStructureProbe() {
  return createStructureProbe();
}

// Local trusted assembly. Native DSH caller verification and IPC are pending.
export function createBackendRuntime(ports?: RuntimePorts) {
  return createWorkNerveRuntime(ports);
}
