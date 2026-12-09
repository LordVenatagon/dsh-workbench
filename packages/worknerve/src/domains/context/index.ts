import type { Owner } from '@worknerve/contracts/structure';

// authorized fact, relation and evidence projection. No business implementation yet.
export const owner = { id: 'context', kind: 'domain', design: 'DD04' } as const satisfies Owner;
