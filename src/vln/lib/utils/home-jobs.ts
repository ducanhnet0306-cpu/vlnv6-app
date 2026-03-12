export type HomeJobsApiShape = {
  items?: unknown[];
  total?: number;
  data?: {
    items?: unknown[];
    total?: number;
  };
} | unknown[] | null;

export const extractJobsPayload = (payload: HomeJobsApiShape) => {
  if (Array.isArray(payload)) {
    return { items: payload, total: undefined as number | undefined };
  }

  const response = payload as Exclude<HomeJobsApiShape, unknown[]>;
  const items =
    Array.isArray(response?.items)
      ? response.items
      : Array.isArray(response?.data?.items)
        ? response.data.items
        : [];

  const total = typeof response?.total === 'number'
    ? response.total
    : typeof response?.data?.total === 'number'
      ? response.data.total
      : undefined;

  return { items, total };
};
