import { FILTER_ID_CONTRACT_TYPE, FILTER_ID_EDUCATION, FILTER_ID_EXPERIENCE, FILTER_ID_SALARY } from '@/constants/filter';
import { GetJobsParams } from '@/services/job-service';
import { FilterApiResponse, JobFilterResponse } from '@/types/job-filter-dto';

export interface FilterSnapshot {
    appliedFilters: any | null;
    salaryMinInput: string;
    salaryMaxInput: string;
    location: {
        province: { id: number | null; name: string } | null;
        district: { id: number | null; name: string } | null;
        ward: { id: number | null; name: string } | null;
    } | null;
    searchKeyword?: string;
}

const buildConfigMaps = (filterConfigData: any) => {
    const configRoot = filterConfigData?.filters ? filterConfigData : null;
    const filterMap = configRoot?.filters && typeof configRoot.filters === 'object' ? configRoot.filters : {};

    const eduItems = (filterMap[FILTER_ID_EDUCATION.toString()] || filterMap[FILTER_ID_EDUCATION])?.items || [];
    const expItems = (filterMap[FILTER_ID_EXPERIENCE.toString()] || filterMap[FILTER_ID_EXPERIENCE])?.items || [];
    const contractItems = (filterMap[FILTER_ID_CONTRACT_TYPE.toString()] || filterMap[FILTER_ID_CONTRACT_TYPE])?.items || [];
    const salaryRanges = (filterMap[FILTER_ID_SALARY.toString()] || filterMap[FILTER_ID_SALARY])?.ranges || [];

    const educationMap = new Map<string, number>();
    const experienceMap = new Map<string, number>();
    const contractMap = new Map<string, number>();

    (eduItems || []).forEach((it: any) => { if (it?.name && typeof it.id === 'number') educationMap.set(it.name, it.id); });
    (expItems || []).forEach((it: any) => { if (it?.name && typeof it.id === 'number') experienceMap.set(it.name, it.id); });
    (contractItems || []).forEach((it: any) => { if (it?.name && typeof it.id === 'number') contractMap.set(it.name, it.id); });

    return { educationMap, experienceMap, contractMap, salaryRanges };
};

export function buildJobListParams(
    params: GetJobsParams,
    filterConfigData: FilterApiResponse,
    filtersData: JobFilterResponse,
    snapshot: FilterSnapshot
): { filterParams: GetJobsParams; hasFilterParams: boolean } {
    const {
        appliedFilters,
        salaryMinInput,
        salaryMaxInput,
        location,
        searchKeyword,
    } = snapshot;

    const linkItems = Array.isArray(filtersData?.links) ? filtersData?.links : [];
    const normalizeNumber = (value: string) => {
        const cleaned = value.replace(/[^0-9]/g, '');
        return cleaned ? Number(cleaned) : undefined;
    };

    const { educationMap, experienceMap, contractMap, salaryRanges } = buildConfigMaps(filterConfigData);

    const getIdsFromNames = (map: Map<string, number>, names: string[] | undefined) => {
        if (!names || names.length === 0) return undefined;
        const ids = names
            .map((n) => map.get(n))
            .filter((id): id is number => typeof id === 'number');
        return ids.length > 0 ? ids : undefined;
    };

    const selectedIndustryId = appliedFilters?.industry
        ? linkItems.find((item: { id?: number; name?: string }) => item.name === appliedFilters.industry)?.id
        : undefined;

    const selectedContractTypeId = appliedFilters?.jobType ? contractMap.get(appliedFilters.jobType) : undefined;

    const educationIds = getIdsFromNames(educationMap, appliedFilters?.educationLevel);
    const experienceIds = getIdsFromNames(experienceMap, appliedFilters?.experience);

    const matchedRange = (salaryRanges || []).find((range: { name?: string }) => range.name === appliedFilters?.salary);
    const salaryFrom = normalizeNumber(salaryMinInput) ?? matchedRange?.from;
    const salaryTo = normalizeNumber(salaryMaxInput) ?? matchedRange?.to;

    const cityId = location?.province?.id ?? undefined;
    const districtId = location?.district?.id ?? undefined;
    const wardId = location?.ward?.id ?? undefined;

    const {
        job_type: _job_type,
        contract_type: _contract_type,
        category_id: _category_id,
        subcategory_id: _subcategory_id,
        city_id: _city_id,
        district_id: _district_id,
        ward_id: _ward_id,
        education: _education,
        experience: _experience,
        salary_from: _salary_from,
        salary_to: _salary_to,
        keyword: _keyword,
        ...restParams
    } = params;

    const filterParams: GetJobsParams = {
        ...restParams,
        city_id: wardId || districtId ? undefined : cityId,
        district_id: wardId ? undefined : districtId,
        ward_id: wardId,
        job_type: selectedIndustryId,
        contract_type: selectedContractTypeId,
        education: educationIds ? educationIds.join(',') : undefined,
        experience: experienceIds ? experienceIds.join(',') : undefined,
        salary_from: salaryFrom,
        salary_to: salaryTo,
        keyword: searchKeyword?.trim() || undefined,
    };

    const hasFilterParams = Boolean(
        filterParams.city_id ||
        filterParams.district_id ||
        filterParams.ward_id ||
        filterParams.job_type ||
        filterParams.contract_type ||
        filterParams.education ||
        filterParams.experience ||
        filterParams.salary_from ||
        filterParams.salary_to ||
        filterParams.keyword
    );

    return { filterParams, hasFilterParams };
}
