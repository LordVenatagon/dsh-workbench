import type { Owner } from '@worknerve/contracts/structure';

// policy, scope, fence and guard. No business implementation yet.
export const owner = { id: 'authorization', kind: 'kernel', design: 'DD02' } as const satisfies Owner;
