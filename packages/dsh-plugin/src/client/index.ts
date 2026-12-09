import type { StructureReport } from '@worknerve/contracts/structure';
import { structureLabel } from '@worknerve/presentation/structure';

export function clientStructureLabel(report: StructureReport): string {
  return structureLabel(report);
}
