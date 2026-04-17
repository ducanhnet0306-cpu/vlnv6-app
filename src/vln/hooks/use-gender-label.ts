import { CommonConfigResponse } from '@/types/common-config';
import { useGetCommonConfig } from './services/use-common-config-service';

/**
 * Tra cứu tên giới tính từ id trong common config.
 * Dùng chung cho useFilterTags, SearchFilterHeader tránh lặp code và duplicate query call.
 */
export function useGenderLabel(genderId: number | null | undefined): string | undefined {
    const { data } = useGetCommonConfig();
    if (typeof genderId !== 'number') return undefined;
    return (data as CommonConfigResponse | undefined)?.gender?.find((item) => item.id === genderId)?.name;
}
