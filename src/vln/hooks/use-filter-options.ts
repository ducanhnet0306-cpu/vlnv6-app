import { FILTER_ID_CONTRACT_TYPE, FILTER_ID_EDUCATION, FILTER_ID_EXPERIENCE, FILTER_ID_SALARY } from "@/constants/filter";
import { useMemo } from "react";
import { useGetJobFilterConfig, useGetJobFilters } from "./services/use-filter-service";
import { FilterApiResponse, JobFilterResponse, LinkItem } from "@/types/job-filter-dto";

export function useFilterOptions() {
    const { data: filtersData, isLoading } = useGetJobFilters();
    const { data: filterConfigData, isLoading: isConfigLoading } = useGetJobFilterConfig();
    return useMemo(() => {
        const defaultData = {
            industries: [{ id: 0, name: 'Tất cả ngành nghề', total: 0, url: '' }],
            jobTypes: [{ id: 0, name: 'Tất cả' }],
            educationOptions: [],
            experienceOptions: [],
            salaryRanges: [] as { label: string; min: number; max: number }[],
            isLoading: isLoading || isConfigLoading,
        };

        if (!filtersData && !filterConfigData) {
            return defaultData;
        }

        // Danh sách ngành nghề lấy từ filtersData
        const linkItems = Array.isArray((filtersData as JobFilterResponse)?.links)
            ? (filtersData as JobFilterResponse).links
            : Array.isArray((filtersData as any)?.data?.links)
                ? (filtersData as any).data.links
                : [];

        // Tính tổng số lượng công việc của tất cả ngành nghề để hiển thị ở mục "Tất cả ngành nghề".
        const countIndustries = linkItems.reduce((sum: number, item: { total?: number }) => sum + (item.total ?? 0), 0);

        // Danh sách loại hình công việc, trình độ học vấn, kinh nghiệm lấy từ filterConfigData
        const configRoot = (filterConfigData as FilterApiResponse)?.filters
            ? (filterConfigData as FilterApiResponse)
            : (filterConfigData as any)?.data?.filters
                ? (filterConfigData as any).data
                : null;

        const filterMap = configRoot?.filters && typeof configRoot.filters === 'object' ? configRoot.filters : {};
        const jobTypeConfig = filterMap[FILTER_ID_CONTRACT_TYPE.toString()] || filterMap[FILTER_ID_CONTRACT_TYPE] || null;
        const educationConfig = filterMap[FILTER_ID_EDUCATION.toString()] || filterMap[FILTER_ID_EDUCATION] || null;
        const experienceConfig = filterMap[FILTER_ID_EXPERIENCE.toString()] || filterMap[FILTER_ID_EXPERIENCE] || null;
        const salaryConfig = filterMap[FILTER_ID_SALARY.toString()] || filterMap[FILTER_ID_SALARY] || null;

        const normalizeRangeValue = (value?: number) => {
            if (typeof value !== 'number' || Number.isNaN(value)) return undefined;
            if (value >= 1_000_000) return Math.round(value / 1_000_000);
            return Math.round(value);
        };

        const mappedSalaryRanges = Array.isArray(salaryConfig?.ranges)
            ? salaryConfig.ranges
                .map((range: { name?: string; from?: number; to?: number }) => {
                    const min = normalizeRangeValue(range.from);
                    const max = normalizeRangeValue(range.to);
                    if (typeof min !== 'number' || typeof max !== 'number') return null;
                    return {
                        label: range.name || `${min} - ${max}`,
                        min,
                        max,
                    };
                })
                .filter(Boolean)
            : [];

        return {
            industries: [
                { id: 0, name: 'Tất cả ngành nghề', total: countIndustries, url: '' },
                ...linkItems.map((item: LinkItem) => ({ id: item.id, name: item.name, total: item.total ?? 0, url: item.url }))
                    .filter((it: Pick<LinkItem, 'id' | 'name' | 'total' | 'url'>) => Boolean(it.name))
            ] as Pick<LinkItem, 'id' | 'name' | 'total' | 'url'>[],
            jobTypes: [{ id: 0, name: 'Tất cả' }, ...(jobTypeConfig?.items
                ?.map((item: { id?: number; name?: string }) => ({ id: item?.id ?? 0, name: item?.name ?? '' }))
                .filter((it: { id: number; name: string }) => Boolean(it.name)) || [])],
            educationOptions: educationConfig?.items?.map((item: { name?: string }) => item?.name).filter(Boolean) || [],
            experienceOptions: experienceConfig?.items?.map((item: { name?: string }) => item?.name).filter(Boolean) || [],
            salaryRanges: mappedSalaryRanges as { label: string; min: number; max: number }[],
            isLoading: isLoading || isConfigLoading,
        };
    }, [filtersData, filterConfigData, isLoading, isConfigLoading]);
}

