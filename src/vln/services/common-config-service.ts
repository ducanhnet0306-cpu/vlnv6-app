import { publicJob } from '@/services/fetch-base';
import { API_ENDPOINTS } from '@/constants/api';

const version = process.env.EXPO_PUBLIC_VERSION || '1.0.0';

export const commonConfigService = {
    getCommonConfig: async <T>(): Promise<T | any> => {
        const resp = await publicJob().get(`${API_ENDPOINTS.COMMON.JOB_CONFIG}?v=${version}`);
        return resp?.data || null;
    }
};
