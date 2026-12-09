// Developer-only structure probe. Not Canonical wire, Adapter ABI or capability DTO.
export type OwnerKind = 'domain' | 'kernel' | 'support';
export type Owner = Readonly<{ id: string; kind: OwnerKind; design: string }>;
export type StructureReport = Readonly<{
  lifecycle: 'stopped' | 'started';
  availability: 'unavailable';
  owners: readonly Owner[];
}>;
