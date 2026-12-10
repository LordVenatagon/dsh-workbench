import type { Owner } from '@worknerve/contracts/structure';

export const owner = { id: 'authorization', kind: 'kernel', design: 'DD02' } as const satisfies Owner;

export interface RequirementAccess {
  mayRead(subject: string, requirementId: string): boolean;
}

export function bindRequirementReader(access: RequirementAccess, subject: string) {
  return (id: string): boolean => access.mayRead(subject, id) === true;
}
