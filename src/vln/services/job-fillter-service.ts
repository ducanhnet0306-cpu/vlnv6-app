import { API_ENDPOINTS, DEFAULT_CATEGORY_ID, DEFAULT_SUBCATEGORY_ID } from '@/constants/api';
import { publicJob, publicListing } from '@/services/fetch-base';

const publicJobGet = async <T>(url: string): Promise<T | null> => {
    const resp = await publicJob().get(url);
    return resp.success ? (resp.data as T) : null;
};

const publicListingGet = async <T>(url: string): Promise<T | null> => {
    const resp = await publicListing().get(url);
    return resp.success ? (resp.data as T) : null;
};

export const jobFilterService = {
    getJobFilter: async <T>(): Promise<T | null> => {
        return await publicListingGet(
            `${API_ENDPOINTS.FILTER.VALUES}?category_id=${DEFAULT_CATEGORY_ID}&subcategory_id=${DEFAULT_SUBCATEGORY_ID}`
        );
    },
    getJobFilterConfig: async <T>(): Promise<T | null> => {
        return await publicJobGet(API_ENDPOINTS.FILTER.CONFIG);
    }
};
