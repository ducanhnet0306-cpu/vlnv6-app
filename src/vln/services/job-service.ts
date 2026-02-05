import { createQueryString } from '@/lib/utils/query-string';
import { publicApi } from '@/services/fetch-base';
import { API_ENDPOINTS, PAGINATION } from '@/constants/api';

export interface GetJobsParams {
  category_id?: number;
  subcategory_id?: number;
  city_id?: number;
  offset?: number;
  limit?: number;
  keyword?: string;
  is_hot?: boolean;
  is_urgent?: boolean;
}

export interface GetLatestJobsParams {
  offset?: number;
  limit?: number;
  forceRefresh?: boolean;
}

const publicGet = async <T>(url: string) => {
  const resp = await publicApi().get(url);
  return resp.success ? (resp.data as T) : null;
}

export const jobService = {
  getJobs: async <T>(params: GetJobsParams): Promise<T | null> => {
    return await publicGet(`${API_ENDPOINTS.CLASSIFIED.LISTING}${createQueryString(params)}`);
  },
  getJobById: async <T>(id: string): Promise<T | null> => {
    return await publicGet(API_ENDPOINTS.CLASSIFIED.DETAIL(id));
  },
  getLatestJobs: async <T>(params?: GetLatestJobsParams): Promise<T | null> => {
    const { forceRefresh, ...restParams } = params || {};
    const defaultParams = {
      offset: PAGINATION.DEFAULT_OFFSET,
      limit: PAGINATION.HOME_NEW_JOBS_LIMIT,
      ...restParams,
    };
    const query = createQueryString(defaultParams);
    return await publicGet(`${API_ENDPOINTS.CLASSIFIED.LATEST}${query}`);
  },
};
