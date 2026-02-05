import { publicApi } from '@/services/fetch-base';
import { API_ENDPOINTS } from '@/constants/api';

const publicGet = async <T>(url: string) => {
  const resp = await publicApi().get(url);
  return resp.success ? (resp.data as T) : null;
}

export const bannerService = {
  getBanners: async <T>(code: string): Promise<T | null> => {
    return await publicGet(API_ENDPOINTS.BANNER.GET_BY_CODE(code));
  },
};
