import { FILTER_ID_CONTRACT_TYPE, FILTER_ID_EDUCATION, FILTER_ID_EXPERIENCE, FILTER_ID_SALARY } from '@/constants/filter';
import { useMemo } from 'react';
import { useGetCommonConfig } from './services/use-common-config-service';
import { useGetJobFilterConfig, useGetJobFilters } from './services/use-filter-service';
import { FilterApiResponse, JobFilterResponse, LinkItem } from '@/types/job-filter-dto';

type SalaryRangeOption = { label: string; min: number; max: number };
type SalaryRangeConfigItem = { name?: string; from?: number; to?: number };
type GenderOption = { id: number; name: string };

function normalizeRangeValue(value?: number) {
    if (typeof value !== 'number' || Number.isNaN(value)) return undefined;
    if (value >= 1_000_000) return Math.round(value / 1_000_000);
    return Math.round(value);
}

function getConfigRoot(configData?: FilterApiResponse | null) {
    return configData?.filters && typeof configData.filters === 'object'
        ? configData
        : (configData as { data?: FilterApiResponse } | undefined)?.data ?? null;
}

export function useFilterOptions() {
    const { data: filtersData, isLoading, isError: isFiltersError } = useGetJobFilters();
    const { data: filterConfigData, isLoading: isConfigLoading, isError: isConfigError } = useGetJobFilterConfig();
    const { data: commonConfigData } = useGetCommonConfig();

    const filterMap = useMemo(() => {
        const configRoot = getConfigRoot(filterConfigData);
        return configRoot?.filters && typeof configRoot.filters === 'object' ? configRoot.filters : {};
    }, [filterConfigData]);

    const genderConfig = useMemo(() => {
        return Array.isArray(commonConfigData?.gender) ? commonConfigData.gender : [];
    }, [commonConfigData]);

    const industries = useMemo(() => {
        const linkItems = Array.isArray((filtersData as JobFilterResponse)?.links)
            ? (filtersData as JobFilterResponse).links
            : Array.isArray((filtersData as { data?: JobFilterResponse })?.data?.links)
                ? (filtersData as { data?: JobFilterResponse }).data?.links ?? []
                : [];

        const countIndustries = linkItems.reduce((sum: number, item: { total?: number }) => sum + (item.total ?? 0), 0);

        return [
            { id: 0, name: 'Tất cả ngành nghề', total: countIndustries, url: '' },
            ...linkItems
                .map((item: LinkItem) => ({ id: item.id, name: item.name, total: item.total ?? 0, url: item.url }))
                .filter((item: Pick<LinkItem, 'id' | 'name' | 'total' | 'url'>) => Boolean(item.name)),
        ] as Pick<LinkItem, 'id' | 'name' | 'total' | 'url'>[];
    }, [filtersData]);

    const jobTypes = useMemo(() => {
        const jobTypeConfig = filterMap[FILTER_ID_CONTRACT_TYPE.toString()] || filterMap[FILTER_ID_CONTRACT_TYPE] || null;

        return [
            { id: 0, name: 'Tất cả' },
            ...(jobTypeConfig?.items
                ?.map((item: { id?: number; name?: string }) => ({ id: item?.id ?? 0, name: item?.name ?? '' }))
                .filter((item: { id: number; name: string }) => Boolean(item.name)) || []),
        ];
    }, [filterMap]);

    const educationOptions = useMemo(() => {
        const educationConfig = filterMap[FILTER_ID_EDUCATION.toString()] || filterMap[FILTER_ID_EDUCATION] || null;

        return educationConfig?.items?.map((item: { name?: string }) => item?.name).filter((name): name is string => Boolean(name)) || [];
    }, [filterMap]);

    const experienceOptions = useMemo(() => {
        const experienceConfig = filterMap[FILTER_ID_EXPERIENCE.toString()] || filterMap[FILTER_ID_EXPERIENCE] || null;

        return experienceConfig?.items?.map((item: { name?: string }) => item?.name).filter((name): name is string => Boolean(name)) || [];
    }, [filterMap]);

    const salaryRanges = useMemo<SalaryRangeOption[]>(() => {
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
            .filter((range): range is SalaryRangeOption => range !== null);
    }, [filterMap]);

    const genderOptions = useMemo<GenderOption[]>(() => {
        return genderConfig.filter((item: GenderOption) => typeof item.id === 'number' && typeof item.name === 'string');
    }, [genderConfig]);

    return useMemo(() => ({
        industries,
        jobTypes,
        educationOptions,
        experienceOptions,
        salaryRanges,
        genderOptions,
        isLoading: isLoading || isConfigLoading,
        isError: isFiltersError || isConfigError,
    }), [industries, jobTypes, educationOptions, experienceOptions, salaryRanges, genderOptions, isLoading, isConfigLoading, isFiltersError, isConfigError]);
}

