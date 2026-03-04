import { publicListing } from '@/services/fetch-base';

export const phoneService = {
    showPhone: async <T>({ data, id }: { data: any; id: string }): Promise<T | any> => {
        const resp = await publicListing().post(`/v1/phone/show`, { data, id });
        return resp.success ? resp?.data : null;
    }
};
