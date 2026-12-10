import type { Owner } from '@worknerve/contracts/structure';
import type { RequirementView, ViewResult } from '@worknerve/contracts/view';

export const owner = { id: 'context', kind: 'domain', design: 'DD04' } as const satisfies Owner;

export interface RequirementSource {
  listIds(): Readonly<{ ids: readonly string[]; coverage: 'complete' | 'unknown' }>;
  find(id: string): RequirementView | undefined;
}

export function readRequirements(
  source: RequirementSource,
  mayRead: (id: string) => boolean,
  requestedId?: string
): ViewResult {
  const selection = requestedId === undefined
    ? source.listIds()
    : { ids: [requestedId], coverage: 'unknown' as const };
  const requirements: RequirementView[] = [];
  let coverage = selection.coverage;

  for (const id of new Set(selection.ids)) {
    if (!mayRead(id)) continue;
    const record = source.find(id);
    if (record?.id !== id) {
      coverage = 'unknown';
      continue;
    }
    requirements.push({ id, title: record.title, plannedDate: record.plannedDate });
  }
  if (requestedId !== undefined && requirements.length === 0) {
    return { status: 'unavailable' };
  }
  return { status: 'ok', requirements, coverage };
}
