export type RequirementView = Readonly<{
  id: string;
  title: string;
  plannedDate: string;
}>;

export type ViewRequest = Readonly<{
  capability: string;
  requirementId?: string;
}>;

export type ViewResult =
  | Readonly<{
      status: 'ok';
      requirements: readonly RequirementView[];
      coverage: 'complete' | 'unknown';
    }>
  | Readonly<{ status: 'unavailable' | 'unsupported' | 'cancelled' }>;

export interface ViewClient {
  query(request: ViewRequest, signal?: AbortSignal): Promise<ViewResult>;
  onClose(listener: () => void): () => void;
}
