import type { StructureReport } from '@worknerve/contracts/structure';

// Developer diagnostic projection only; not Atlas UI or an authorized business view.
export function structureLabel(report: StructureReport): string {
  return `Structure: ${report.lifecycle}; business: ${report.availability}`;
}
