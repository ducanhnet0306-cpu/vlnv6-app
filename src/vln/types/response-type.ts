export interface ListResponse<T> {
  items: T[];
  hasMore: boolean;
  nextPage?: number;
  totalPage?: number;
  total?: number;
}

export const listResponseDefault: ListResponse<any> = {
  items: [],
  hasMore: false
};