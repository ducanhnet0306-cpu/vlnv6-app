import { FILTER_ID_CONTRACT_TYPE, FILTER_ID_EDUCATION, FILTER_ID_EXPERIENCE, FILTER_ID_SALARY } from "@/constants/filter";
import { useMemo } from "react";
import { useGetJobFilterConfig, useGetJobFilters } from "./services/use-filter-service";
import { FilterApiResponse, JobFilterResponse, LinkItem } from "@/types/job-filter-dto";

type SalaryRangeOption = { label: string; min: number; max: number };
type SalaryRangeConfigItem = { name?: string; from?: number; to?: number };

function normalizeRangeValue(value?: number) {
    if (typeof value !== 'number' || Number.isNaN(value)) return undefined;
    if (value >= 1_000_000) return Math.round(value / 1_000_000);
    return Math.round(value);
}

export function useFilterOptions() {
    const { data: filtersData, isLoading } = useGetJobFilters();
    const { data: filterConfigData, isLoading: isConfigLoading } = useGetJobFilterConfig();

    const industries = useMemo(() => {
        const linkItems = Array.isArray((filtersData as JobFilterResponse)?.links)
            ? (filtersData as JobFilterResponse).links
            : Array.isArray((filtersData as any)?.data?.links)
                ? (filtersData as any).data.links
                : [];

        const countIndustries = linkItems.reduce((sum: number, item: { total?: number }) => sum + (item.total ?? 0), 0);

        return [
            { id: 0, name: 'Tất cả ngành nghề', total: countIndustries, url: '' },
            ...linkItems
                .map((item: LinkItem) => ({ id: item.id, name: item.name, total: item.total ?? 0, url: item.url }))
                .filter((it: Pick<LinkItem, 'id' | 'name' | 'total' | 'url'>) => Boolean(it.name)),
        ] as Pick<LinkItem, 'id' | 'name' | 'total' | 'url'>[];
    }, [filtersData]);

    const jobTypes = useMemo(() => {
        const configRoot = (filterConfigData as FilterApiResponse)?.filters
            ? (filterConfigData as FilterApiResponse)
            : (filterConfigData as any)?.data?.filters
                ? (filterConfigData as any).data
                : null;

        const filterMap = configRoot?.filters && typeof configRoot.filters === 'object' ? configRoot.filters : {};
        const jobTypeConfig = filterMap[FILTER_ID_CONTRACT_TYPE.toString()] || filterMap[FILTER_ID_CONTRACT_TYPE] || null;

        return [
            { id: 0, name: 'Tất cả' },
            ...(jobTypeConfig?.items
                ?.map((item: { id?: number; name?: string }) => ({ id: item?.id ?? 0, name: item?.name ?? '' }))
                .filter((it: { id: number; name: string }) => Boolean(it.name)) || []),
        ];
    }, [filterConfigData]);

    const educationOptions = useMemo(() => {
        const configRoot = (filterConfigData as FilterApiResponse)?.filters
            ? (filterConfigData as FilterApiResponse)
            : (filterConfigData as any)?.data?.filters
                ? (filterConfigData as any).data
                : null;

        const filterMap = configRoot?.filters && typeof configRoot.filters === 'object' ? configRoot.filters : {};
        const educationConfig = filterMap[FILTER_ID_EDUCATION.toString()] || filterMap[FILTER_ID_EDUCATION] || null;

        return educationConfig?.items?.map((item: { name?: string }) => item?.name).filter(Boolean) || [];
    }, [filterConfigData]);

    const experienceOptions = useMemo(() => {
        const configRoot = (filterConfigData as FilterApiResponse)?.filters
            ? (filterConfigData as FilterApiResponse)
            : (filterConfigData as any)?.data?.filters
                ? (filterConfigData as any).data
                : null;

        const filterMap = configRoot?.filters && typeof configRoot.filters === 'object' ? configRoot.filters : {};
        const experienceConfig = filterMap[FILTER_ID_EXPERIENCE.toString()] || filterMap[FILTER_ID_EXPERIENCE] || null;

        return experienceConfig?.items?.map((item: { name?: string }) => item?.name).filter(Boolean) || [];
    }, [filterConfigData]);

    const salaryRanges = useMemo<SalaryRangeOption[]>(() => {
        const configRoot = (filterConfigData as FilterApiResponse)?.filters
            ? (filterConfigData as FilterApiResponse)
            : (filterConfigData as any)?.data?.filters
                ? (filterConfigData as any).data
                : null;

        const filterMap = configRoot?.filters && typeof configRoot.filters === 'object' ? configRoot.filters : {};
        const salaryConfig = filterMap[FILTER_ID_SALARY.toString()] || filterMap[FILTER_ID_SALARY] || null;
        const salaryRangesData = Array.isArray(salaryConfig?.ranges)
            ? (salaryConfig.ranges as SalaryRangeConfigItem[])
            : [];

        return salaryRangesData
            .map((range: SalaryRangeConfigItem) => {
                const min = normalizeRangeValue(range.from);
                const max = normalizeRangeValue(range.to);
                if (typeof min !== 'number' || typeof max !== 'number') return null;
                return {
                    label: range.name || `${min} - ${max}`,
                    min,
                    max,
                };
            })
            .filter((range): range is SalaryRangeOption => range !== null)
    }, [filterConfigData]);

    return useMemo(() => ({
        industries,
        jobTypes,
        educationOptions,
        experienceOptions,
        salaryRanges,
        isLoading: isLoading || isConfigLoading,
    }), [industries, jobTypes, educationOptions, experienceOptions, salaryRanges, isLoading, isConfigLoading]);
}

