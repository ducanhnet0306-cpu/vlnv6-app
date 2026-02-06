import { API_ENDPOINTS } from '@/constants/api';
import { createQueryString } from '@/lib/utils/query-string';
import { publicJob, publicListing } from '@/services/fetch-base';

export interface GetJobsParams {
  category_id?: number;
  subcategory_id?: number;
  city_id?: number;
  district_id?: number;
  job_type?: number;
  contract_type?: number;
  education?: string;
  experience?: string;
  salary_from?: number;
  salary_to?: number;
  offset?: number;
  limit?: number;
}

export interface GetJobFeedParams {
  limit?: number;
  offset?: number;
  category_id?: number;
  subcategory_id?: number;
  city_id?: number;
  district_id?: number;
  job_type?: number;
  contract_type?: number;
  education?: string;
  experience?: string;
  salary_from?: number;
  salary_to?: number;
}

export interface GetTopAdsParams {
  site_id: number;
  category_id: number;
  limit?: number;
  offset?: number;
  page_type?: string;
}

const publicGet = async <T>(url: string) => {
  const resp = await publicJob().get(url);
  return resp.success ? (resp.data as T) : null;
}

export const jobService = {
  getJobs: async <T>(params: GetJobsParams): Promise<T | null> => {
    return await publicGet(`${API_ENDPOINTS.CLASSIFIED.LISTING}${createQueryString(params)}`);
  },
  getJobById: async <T>(id: string): Promise<T | null> => {
    const resp = await publicListing().get(API_ENDPOINTS.CLASSIFIED.DETAIL(id));
    return resp.success ? (resp.data as T) : null;
  },
  getLatestJobs: async <T>(params: GetJobFeedParams): Promise<T | null> => {
    return await publicGet(`${API_ENDPOINTS.CLASSIFIED.LATEST}${createQueryString(params)}`);
  },
  getEnterpriseJobs: async <T>(params: GetJobFeedParams): Promise<T | null> => {
    return await publicGet(`${API_ENDPOINTS.CLASSIFIED.ENTERPRISE}${createQueryString(params)}`);
  },
  getTopAdsJobs: async <T>(params: GetTopAdsParams): Promise<T | null> => {
    const resp = await publicListing().get(`${API_ENDPOINTS.CLASSIFIED.TOP_ADS}${createQueryString(params)}`);
    return resp.success ? (resp.data as T) : null;
  }
};
