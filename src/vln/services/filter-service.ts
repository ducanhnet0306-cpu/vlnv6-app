import { createQueryString } from '@/lib/utils/query-string';
import { publicJob, publicListing } from '@/services/fetch-base';
import { API_ENDPOINTS, DEFAULT_CATEGORY_ID, DEFAULT_SUBCATEGORY_ID } from '@/constants/api';

const publicListingGet = async <T>(url: string): Promise<T | null> => {
  const resp = await publicListing().get(url);
  return resp.success ? (resp.data as T) : null;
};

const publicJobGet = async <T>(url: string): Promise<T | null> => {
  const resp = await publicJob().get(url);
  return resp.success ? (resp.data as T) : null;
};

export const filterService = {
  getFilterValues: async <T>(params?: { category_id?: number; subcategory_id?: number }): Promise<T | null> => {
    const query = createQueryString({
      category_id: DEFAULT_CATEGORY_ID,
      subcategory_id: DEFAULT_SUBCATEGORY_ID,
      ...(params || {})
    });
    return await publicListingGet(`${API_ENDPOINTS.FILTER.VALUES}${query}`);
  },
  getFilterConfig: async <T>(): Promise<T | null> => {
    return await publicJobGet(API_ENDPOINTS.FILTER.CONFIG);
  },
  getCitiesConfig: async <T>(): Promise<T | null> => {
    return await publicJobGet(API_ENDPOINTS.LOCATION.CITIES_CONFIG);
  },
  getJobFilter: async <T>(): Promise<T | null> => {
    return await publicListingGet(
      `${API_ENDPOINTS.FILTER.VALUES}?category_id=${DEFAULT_CATEGORY_ID}&subcategory_id=${DEFAULT_SUBCATEGORY_ID}`
    );
  },
  getJobFilterConfig: async <T>(): Promise<T | null> => {
    return await publicJobGet(API_ENDPOINTS.FILTER.CONFIG);
  },
};
