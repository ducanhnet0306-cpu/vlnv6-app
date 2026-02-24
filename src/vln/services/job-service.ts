import { createQueryString } from '@/lib/utils/query-string';
import { publicJob, publicListing } from '@/services/fetch-base';

export interface GetJobsParams {
  category_id?: number;
  subcategory_id?: number;
  city_id?: number;
  offset?: number;
  limit?: number;
  t?:Date; 
}

const publicGet = async <T>(url: string) => {
  const resp = await publicJob().get(url);
  return resp.success ? (resp.data as T) : null;
}

export const jobService = {
  getJobs: async <T>(params: GetJobsParams): Promise<T | null> => {
    return await publicGet(`/v1/classifieds/listing${createQueryString(params)}`);
  },
  getJobById: async <T>(id: string): Promise<T | null> => {
    const resp = await publicListing().get(`/v1/classifieds/${id}/job`);
    return resp.success ? (resp.data as T) : null;
  }
};
