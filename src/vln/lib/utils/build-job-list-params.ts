import { FILTER_ID_CONTRACT_TYPE, FILTER_ID_EDUCATION, FILTER_ID_EXPERIENCE, FILTER_ID_SALARY } from '@/constants/filter';
import { GetJobsParams } from '@/services/job-service';
import { AppliedFilters } from '@/types/filter-dto';
import { FilterApiResponse, FilterConfig, FilterListItem, FilterRangeItem, JobFilterResponse } from '@/types/job-filter-dto';

export interface FilterSnapshot {
    appliedFilters: AppliedFilters | null;
    salaryMinInput: string;
    salaryMaxInput: string;
    gender?: number | null;
    location: {
        province: { id: number | null; name: string } | null;
        district: { id: number | null; name: string } | null;
        ward: { id: number | null; name: string } | null;
    } | null;
    searchKeyword?: string;
}

type FilterConfigMap = Record<string, FilterConfig | undefined>;

const getFilterMap = (filterConfigData?: FilterApiResponse | null) => {
    return filterConfigData?.filters && typeof filterConfigData.filters === 'object'
        ? (filterConfigData.filters as FilterConfigMap)
        : {};
};

const buildConfigMaps = (filterConfigData?: FilterApiResponse | null) => {
    const filterMap = getFilterMap(filterConfigData);

    const eduItems = (filterMap[FILTER_ID_EDUCATION.toString()] || filterMap[FILTER_ID_EDUCATION])?.items || [];
    const expItems = (filterMap[FILTER_ID_EXPERIENCE.toString()] || filterMap[FILTER_ID_EXPERIENCE])?.items || [];
    const contractItems = (filterMap[FILTER_ID_CONTRACT_TYPE.toString()] || filterMap[FILTER_ID_CONTRACT_TYPE])?.items || [];
    const salaryRanges = (filterMap[FILTER_ID_SALARY.toString()] || filterMap[FILTER_ID_SALARY])?.ranges || [];

    const educationMap = new Map<string, number>();
    const experienceMap = new Map<string, number>();
    const contractMap = new Map<string, number>();

    (eduItems as FilterListItem[]).forEach((it) => { if (it?.name && typeof it.id === 'number') educationMap.set(it.name, it.id); });
    (expItems as FilterListItem[]).forEach((it) => { if (it?.name && typeof it.id === 'number') experienceMap.set(it.name, it.id); });
    (contractItems as FilterListItem[]).forEach((it) => { if (it?.name && typeof it.id === 'number') contractMap.set(it.name, it.id); });

    return { educationMap, experienceMap, contractMap, salaryRanges };
};

export function buildJobListParams(
    params: GetJobsParams,
    filterConfigData: FilterApiResponse | null | undefined,
    filtersData: JobFilterResponse,
    snapshot: FilterSnapshot
): { filterParams: GetJobsParams; hasFilterParams: boolean } {
    const {
        appliedFilters,
        salaryMinInput,
        salaryMaxInput,
        gender,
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

    const matchedRange = (salaryRanges as FilterRangeItem[]).find((range) => range.name === appliedFilters?.salary);
    const salaryFrom = normalizeNumber(salaryMinInput) ?? matchedRange?.from;
    const salaryTo = normalizeNumber(salaryMaxInput) ?? matchedRange?.to;
    const salary = salaryFrom !== undefined || salaryTo !== undefined
        ? `${salaryFrom ?? ''}-${salaryTo ?? ''}`
        : undefined;
    const genderId = typeof gender === 'number'
        ? gender
        : typeof appliedFilters?.gender === 'number'
            ? appliedFilters.gender
            : undefined;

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
        salary,
        gender: genderId,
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
        filterParams.salary ||
        filterParams.gender ||
        filterParams.keyword
    );

    return { filterParams, hasFilterParams };
}
