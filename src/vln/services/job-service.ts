import { createQueryString } from '@/lib/utils/query-string';
import { privateJob, publicJob, publicListing } from '@/services/fetch-base';
import { API_ENDPOINTS } from '@/constants/api';

export interface GetJobsParams {
  category_id?: number;
  subcategory_id?: number;
  city_id?: number;
  district_id?: number;
  ward_id?: number;
  job_type?: number;
  contract_type?: number;
  education?: string;
  experience?: string;
  salary?: string;
  salary_from?: number;
  salary_to?: number;
  offset?: number;
  limit?: number;
  t?: Date;
  keyword?: string;
  gender?: number;
  is_hot?: boolean;
  is_urgent?: boolean;
  is_company?: boolean;
  is_best_homepage?: boolean;
  is_best?: boolean;
  is_listing?: boolean;
  q?: string;
}

export interface GetJobFeedParams {
  limit?: number;
  offset?: number;
  category_id?: number;
  subcategory_id?: number;
  city_id?: number;
  district_id?: number;
  ward_id?: number;
  job_type?: number;
  contract_type?: number;
  education?: string;
  experience?: string;
  salary?: string;
  salary_from?: number;
  salary_to?: number;
  is_company?: boolean;
}

export interface GetTopAdsParams {
  site_id: number;
  category_id: number;
  limit?: number;
  offset?: number;
  page_type?: string;
}

const publicListingGet = async <T>(url: string): Promise<T | null> => {
  const resp = await publicListing().get(url);
  return resp.success ? (resp.data as T) : null;
};

const publicJobGet = async <T>(url: string): Promise<T | null> => {
  const resp = await publicJob().get(url);
  return resp.success ? (resp.data as T) : null;
};

const privateJobGet = async <T>(url: string, token?: string): Promise<T | null> => {
  const resp = await privateJob(token).get(url);
  return resp.success ? (resp.data as T) : null;
};

export const jobService = {
  getJobs: async <T>(params: GetJobsParams): Promise<T | null> => {
    return await publicJobGet(`${API_ENDPOINTS.CLASSIFIED.LISTING}${createQueryString(params)}`);
  },
  getJobById: async <T>(id: string): Promise<T | null> => {
    return await publicListingGet(API_ENDPOINTS.CLASSIFIED.DETAIL(id));
  },
  getLatestJobs: async <T>(params: GetJobFeedParams): Promise<T | null> => {
    return await publicJobGet(`${API_ENDPOINTS.CLASSIFIED.LATEST}${createQueryString(params)}`);
  },
  getEnterpriseJobs: async <T>(params: GetJobFeedParams): Promise<T | null> => {
    return await publicJobGet(`${API_ENDPOINTS.CLASSIFIED.ENTERPRISE}${createQueryString(params)}`);
  },
  getBestJobs: async <T>(params: GetJobsParams): Promise<T | null> => {
    return await publicJobGet(`${API_ENDPOINTS.CLASSIFIED.LISTING}${createQueryString({ ...params, is_best_homepage: true, is_best: true })}`);
  },
  getTopAdsJobs: async <T>(params: GetTopAdsParams): Promise<T | null> => {
    return await publicListingGet(`${API_ENDPOINTS.CLASSIFIED.TOP_ADS}${createQueryString(params)}`);
  },
  getSuitableJobs: async <T>(params: GetJobsParams, token?: string): Promise<T | null> => {
    return await privateJobGet(`${API_ENDPOINTS.CLASSIFIED.SUITABLE}${createQueryString(params)}`, token);
  },
  getSuggestsJobs: async <T>(params: GetJobsParams): Promise<T | null> => {
    return await publicJobGet(`${API_ENDPOINTS.CLASSIFIED.SUGGEST}${createQueryString(params)}`);
  }
};
