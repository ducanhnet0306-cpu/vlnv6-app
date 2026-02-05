import { createQueryString } from '@/lib/utils/query-string';
import { publicApi } from '@/services/fetch-base';
import { API_ENDPOINTS, DEFAULT_CATEGORY_ID, DEFAULT_SUBCATEGORY_ID } from '@/constants/api';

const publicGet = async <T>(url: string) => {
  const resp = await publicApi().get(url);
  return resp.success ? (resp.data as T) : null;
}

export const filterService = {
  getFilterValues: async <T>(params?: { category_id?: number; subcategory_id?: number }): Promise<T | null> => {
    const query = createQueryString({
      category_id: DEFAULT_CATEGORY_ID,
      subcategory_id: DEFAULT_SUBCATEGORY_ID,
      ...(params || {})
    });
    return await publicGet(`${API_ENDPOINTS.FILTER.VALUES}${query}`);
  },
  getFilterConfig: async <T>(): Promise<T | null> => {
    return await publicGet(API_ENDPOINTS.FILTER.CONFIG);
  },
  getCitiesConfig: async <T>(): Promise<T | null> => {
    return await publicGet(API_ENDPOINTS.LOCATION.CITIES_CONFIG);
  },
};
