export type HomeJobsListResponse<TItem> = {
  items: TItem[];
  total?: number;
  has_next?: boolean;
  next_total?: number;
};
