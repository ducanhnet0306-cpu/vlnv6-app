import { publicJob } from '@/services/fetch-base';

const publicGet = async <T>(url: string): Promise<T | null> => {
    const resp = await publicJob().get(url);
    return resp.success ? (resp.data as T) : null;
};

export const locationService = {
    getLocations: async <T>(): Promise<T | null> => {
        return await publicGet('/v1/cities/config');
    }
};
