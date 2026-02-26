import { publicJob } from '@/services/fetch-base';
import { CommonConfigResponse } from '@/types/common-config';

const version = process.env.EXPO_PUBLIC_VERSION || '1.0.0';

export const commonConfigService = {
    getCommonConfig: async <T>(): Promise<T | any> => {
        const resp = await publicJob().get(`/v1/common/config?v=${version}`);
        return resp?.data || null;
    }
};
