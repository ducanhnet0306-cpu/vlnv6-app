import { createQueryString } from '@/lib/utils/query-string';
import { privateJob, publicJob, publicListing } from '@/services/fetch-base';
import { API_ENDPOINTS, PAGINATION } from '@/constants/api';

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
  t?: Date;
  keyword?: string;
  is_hot?: boolean;
  is_urgent?: boolean;
  is_company?: boolean;
  is_best_homepage?: boolean;
  is_best?: boolean;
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
  is_company?: boolean;
}

export interface GetTopAdsParams {
  site_id: number;
  category_id: number;
  limit?: number;
  offset?: number;
  page_type?: string;
}

const TOKEN ='eyJhbGciOiJkaXIiLCJlbmMiOiJBMTI4Q0JDLUhTMjU2IiwidHlwIjoiSldUIiwiY3R5IjoiSldUIn0..dOO2r7dbshFaSyi47-BRew.uEgFn4gPqHuOaYmPcZmN6jeg0oTvOLqVbjATQGEtZ_jtSph0A32kFEXG8iVexsuNghNOxyNUUYUefXSlhY8quZHT5zM0tEGtxK9Ibef_Owq1F-X7Xp7DA8_k99bk1auxBR9ru7BHqeKEaAV20YY5EhBRjb6rjm7UJlMdSR5oZqo1VyO4fg_oQsRkwJ01uOGkq8jRPiFwnLD77aDaKKUQrRQk2WGnzU7YA1uTCIR-OdxFNYbwNUfeoX3OFfdt8cwD8AO01xmsm8UrP43eXOb-Hzjvp6BFo5oaIxYa79lA5ocYe7mFOUH8K_4aP35byD5iPMWE3bMGngL_aVaCARjbROcw8o6EzTk5UbXuXDTBN_UHnbjqhY2S3MmidSaIfO6-MJmPKwlzIRc00zSNGgIfsNrgY35HcJV1KOYWRVo6mMnUQa66SMsVDojiIoRgRIUl6oPDrqcKkevyZCV9erdR8ieaNYB6QthcewwR9dbZt-VKmjG4CEpGHqwS13RxKms4fC-hclNcfPpM3DykugcuJg6JDRRP7ODmPirx9aaQaOxywY915Y711mxAFDtaOXKaGX28yDKE4a3Yw2va4vpxBsYpupdPBjtIqbCIvdYQyhRDF2GwskzSBQ2c1lTKgW0JoLvj5mvCOgx4nLYlILzeb48SsxQwB5CAKQwJYM1UcMWTzPpm0wz9G1w58fsa5-qH9nnVv1iTY_g1HQbJNa6TFi7_sNj4adixmtCDG8bTS1SW_gZ4tQmwD9wZ0sfmC2bt.k4YxeBJdIv9FasjPK1uBAA'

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
  getBestJobs: async <T>(params: GetJobsParams): Promise<T | null> => {
    return await publicJobGet(`${API_ENDPOINTS.CLASSIFIED.BEST_JOBS}${createQueryString(params)}`);
  },
  getRecommendedByCVJobs: async <T>(params: GetJobsParams): Promise<T | null> => {
    return await privateJobGet(`${API_ENDPOINTS.CLASSIFIED.RECOMMENDED_BY_CV}${createQueryString(params)}`, TOKEN);
  }
};
