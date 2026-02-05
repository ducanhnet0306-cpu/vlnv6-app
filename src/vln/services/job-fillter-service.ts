import { publicListing } from '@/services/fetch-base';

const publicGet = async <T>(url: string): Promise<T | null> => {
    const resp = await publicListing().get(url);
    return resp.success ? (resp.data as T) : null;
};

export const jobFilterService = {
    getJobFilter: async <T>(): Promise<T | null> => {
        return await publicGet('v1/jobfilters/values?category_id=2&subcategory_id=3');
    }
};
