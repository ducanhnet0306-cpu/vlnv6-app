import { ListResponse, listResponseDefault } from "@/types/response-type";
interface TransformListResponseProps<T> {
  data: ListResponse<T> | null,
  page: number,
  pageSize?: number,
  maxPage?: number,
  addUniqueKey?: boolean
}

/**
 * Transform: update hasMore, nextPage, totalPage
 * @param res - API response
 * @param page - Current page number
 * @param pageSize - Number of items per page (default: 20)
 * @returns ListResponse with pagination metadata
 */
export function transformListResponse<T extends Record<string, any>>(
  {
    data,
    page = 1,
    pageSize = 20,
    maxPage = 1000,
    addUniqueKey = false
  }: TransformListResponseProps<T>
): ListResponse<T> {

  if (!data) return { ...listResponseDefault };

  const { items, total } = data;
  const totalPage = Math.ceil(total || items.length / pageSize);
  const hasMore = page < totalPage && page < maxPage;
  const nextPage = hasMore ? page + 1 : undefined;

  const start = pageSize * (page - 1);
  const transformedItems = addUniqueKey
    ? items.map((item, index) => ({
      ...item,
      uniqueKey: `${item.id}_${page}_${index}`,
      uniqueIndex: start + index
    }))
    : items;

  return {
    items: transformedItems,
    hasMore,
    nextPage,
    totalPage,
    total,
  };
}