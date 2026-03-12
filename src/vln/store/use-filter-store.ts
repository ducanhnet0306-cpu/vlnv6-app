import { FILTER_ID_CONTRACT_TYPE, FILTER_ID_EDUCATION, FILTER_ID_EXPERIENCE, FILTER_ID_SALARY } from '@/constants/filter';
import { GetJobsParams } from '@/services/job-service';
import { FilterApiResponse, JobFilterResponse } from '@/types/job-filter-dto';
import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

// Build quick lookup maps (name -> id) from filter config to avoid repeated array scans.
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

interface FilterState {
    // Tìm kiếm
    searchKeyword: string;
    searchModalVisible: boolean;

    // Địa điểm
    selectedLocation: string;
    locationModalVisible: boolean;
    location: {
        province: { id: number | null; name: string } | null;
        district: { id: number | null; name: string } | null;
    } | null;
    availableDistricts: string[];

    // Bộ lọc
    filterModalVisible: boolean;
    selectedIndustry: string | null;
    selectedSalary: string | null;
    selectedJobType: string | null;
    salaryMinInput: string;
    salaryMaxInput: string;
    salarySelectedRange: string | null;
    educationLevel: string[];
    experience: string[];

    // Bộ lọc đã áp dụng
    appliedFilters: any | null;

    // Sắp xếp
    sortBy: string;

    // Hành động
    setSearchKeyword: (keyword: string) => void;
    setSearchModalVisible: (visible: boolean) => void;

    setLocationModalVisible: (visible: boolean) => void;
    setAvailableDistricts: (districts: string[]) => void;
    setLocationSelection: (payload: {
        provinceName?: string | null;
        provinceId?: number | null;
        districtName?: string | null;
        districtId?: number | null;
    }) => void;

    setFilterModalVisible: (visible: boolean) => void;
    setSelectedIndustry: (industry: string | null) => void;
    setSelectedSalary: (salary: string | null) => void;
    setSelectedJobType: (jobType: string | null) => void;
    setSalaryMinInput: (value: string) => void;
    setSalaryMaxInput: (value: string) => void;
    setSalarySelectedRange: (value: string | null) => void;
    // Hàm setters chấp nhận một mảng mới hoặc một hàm cập nhật giống như state của React
    setEducationLevel: (levels: string[] | ((prev: string[]) => string[])) => void;
    setExperience: (exp: string[] | ((prev: string[]) => string[])) => void;

    setAppliedFilters: (filters: any) => void;
    removeFilter: (type: string, value: string) => void;
    resetFilters: () => void;
    resetSalary: () => void;

    setSortBy: (sort: string) => void;

    buildJobListParams: (
        params: GetJobsParams,
        filterConfigData: FilterApiResponse,
        filtersData: JobFilterResponse,
        snapshot?: {
            appliedFilters: any | null;
            salaryMinInput: string;
            salaryMaxInput: string;
            location: FilterState['location'];
            searchKeyword?: string;
        }
    ) => { filterParams: GetJobsParams; hasFilterParams: boolean };

    resetLocation: () => void;
}

const filterStorage = {
    getItem: async (name: string) => SecureStore.getItemAsync(name),
    setItem: async (name: string, value: string) => SecureStore.setItemAsync(name, value),
    removeItem: async (name: string) => SecureStore.deleteItemAsync(name),
};

export const useFilterStore = create<FilterState>()(persist((set, get) => ({
    // Trạng thái ban đầu
    searchKeyword: '',
    searchModalVisible: false,

    selectedLocation: 'Toàn quốc',
    locationModalVisible: false,
    location: null,
    availableDistricts: [],

    filterModalVisible: false,
    selectedIndustry: null,
    selectedSalary: null,
    selectedJobType: null,
    salaryMinInput: '',
    salaryMaxInput: '',
    salarySelectedRange: null,
    educationLevel: [],
    experience: [],
    // Chứa bộ lọc ngành nghề, mức lương, loại hình công việc, trình độ học vấn, kinh nghiệm đã áp dụng
    appliedFilters: null,
    sortBy: '0',

    // Hành động
    setSearchKeyword: (keyword) => set({ searchKeyword: keyword }),
    setSearchModalVisible: (visible) => set({ searchModalVisible: visible }),
    setLocationModalVisible: (visible) => set({ locationModalVisible: visible }),
    setAvailableDistricts: (districts) => set({ availableDistricts: districts }),
    setLocationSelection: (payload) => set((state) => {
        const provinceName = payload.provinceName ?? 'Toàn quốc';
        const districtName = payload.districtName ?? null;
        const provinceId = payload.provinceId ?? null;
        const districtId = payload.districtId ?? null;
        const selectedLocation = districtName || (provinceName && provinceName !== 'Toàn quốc' ? provinceName : 'Toàn quốc');
        const location = provinceName && provinceName !== 'Toàn quốc'
            ? {
                province: { id: provinceId, name: provinceName },
                district: districtName ? { id: districtId, name: districtName } : null,
            }
            : null;

        return {
            selectedLocation,
            location,
        };
    }),

    setFilterModalVisible: (visible) => set({ filterModalVisible: visible }),
    setSelectedIndustry: (industry) => set({ selectedIndustry: industry }),
    setSelectedSalary: (salary) => set({ selectedSalary: salary }),
    setSelectedJobType: (jobType) => set({ selectedJobType: jobType }),
    setSalaryMinInput: (value) => set({ salaryMinInput: value }),
    setSalaryMaxInput: (value) => set({ salaryMaxInput: value }),
    setSalarySelectedRange: (value) => set({ salarySelectedRange: value }),
    setEducationLevel: (levels) =>
        set((state) => ({
            educationLevel: typeof levels === 'function'
                ? (levels as (prev: string[]) => string[])(state.educationLevel)
                : levels,
        })),
    setExperience: (exp) =>
        set((state) => ({
            experience: typeof exp === 'function'
                ? (exp as (prev: string[]) => string[])(state.experience)
                : exp,
        })),

    setAppliedFilters: (filters) => set({ appliedFilters: filters }),

    removeFilter: (type, value) => set((state) => {
        if (!state.appliedFilters) return state;

        const updatedFilters = { ...state.appliedFilters };
        const nextState: Partial<FilterState> = {};

        if (type === 'industry') {
            updatedFilters.industry = null;
            nextState.selectedIndustry = null;
        } else if (type === 'salary') {
            updatedFilters.salary = null;
            nextState.selectedSalary = null;
            nextState.salaryMinInput = '';
            nextState.salaryMaxInput = '';
            nextState.salarySelectedRange = null;
        } else if (type === 'jobType') {
            updatedFilters.jobType = null;
            nextState.selectedJobType = null;
        } else if (type === 'education') {
            const nextEducation = state.educationLevel.filter((item: string) => item !== value);
            updatedFilters.educationLevel = nextEducation;
            nextState.educationLevel = nextEducation;
        } else if (type === 'experience') {
            const nextExperience = state.experience.filter((item: string) => item !== value);
            updatedFilters.experience = nextExperience;
            nextState.experience = nextExperience;
        }

        return { appliedFilters: updatedFilters, ...nextState };
    }),

    resetFilters: () => set({
        selectedIndustry: null,
        selectedSalary: null,
        selectedJobType: null,
        salaryMinInput: '',
        salaryMaxInput: '',
        salarySelectedRange: null,
        educationLevel: [],
        experience: [],
        appliedFilters: null,
    }),

    resetSalary: () => set({
        salaryMinInput: '',
        salaryMaxInput: '',
        salarySelectedRange: null,
    }),

    setSortBy: (sort) => set({ sortBy: sort }),

    buildJobListParams: (params, filterConfigData: FilterApiResponse, filtersData: JobFilterResponse, snapshot) => {
        const source = snapshot ?? get();
        const {
            appliedFilters,
            salaryMinInput,
            salaryMaxInput,
            location,
            searchKeyword,
        } = source;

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

        // Lấy ID ngành nghề
        const selectedIndustryId = appliedFilters?.industry
            ? linkItems.find((item: { id?: number; name?: string }) => item.name === appliedFilters.industry)?.id
            : undefined;

        // Lấy ID loại hình công việc (map lookup)
        const selectedContractTypeId = appliedFilters?.jobType ? contractMap.get(appliedFilters.jobType) : undefined;

        const educationIds = getIdsFromNames(educationMap, appliedFilters?.educationLevel);
        const experienceIds = getIdsFromNames(experienceMap, appliedFilters?.experience);

        const matchedRange = (salaryRanges || []).find((range: { name?: string }) => range.name === appliedFilters?.salary);
        const salaryFrom = normalizeNumber(salaryMinInput) ?? matchedRange?.from;
        const salaryTo = normalizeNumber(salaryMaxInput) ?? matchedRange?.to;

        const cityId = location?.province?.id ?? undefined;
        const districtId = location?.district?.id ?? undefined;

        const {
            job_type: _job_type,
            contract_type: _contract_type,
            category_id: _category_id,
            subcategory_id: _subcategory_id,
            city_id: _city_id,
            district_id: _district_id,
            education: _education,
            experience: _experience,
            salary_from: _salary_from,
            salary_to: _salary_to,
            keyword: _keyword,
            ...restParams
        } = params;

        const filterParams: GetJobsParams = {
            ...restParams,
            city_id: districtId ? undefined : cityId,
            district_id: districtId,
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
            filterParams.job_type ||
            filterParams.contract_type ||
            filterParams.education ||
            filterParams.experience ||
            filterParams.salary_from ||
            filterParams.salary_to ||
            filterParams.keyword
        );

        return { filterParams, hasFilterParams };
    },

    resetLocation: () => set({
        selectedLocation: 'Toàn quốc',
        location: null,
        availableDistricts: [],
    }),
}), {
    name: 'filter-store',
    storage: createJSONStorage(() => filterStorage),
    partialize: (state) => ({
        selectedLocation: state.selectedLocation,
        location: state.location,
        selectedIndustry: state.selectedIndustry,
        selectedSalary: state.selectedSalary,
        selectedJobType: state.selectedJobType,
        educationLevel: state.educationLevel,
        experience: state.experience,
        appliedFilters: state.appliedFilters,
        sortBy: state.sortBy,
        salaryMinInput: state.salaryMinInput,
        salaryMaxInput: state.salaryMaxInput,
        salarySelectedRange: state.salarySelectedRange,
        searchKeyword: state.searchKeyword,
    }),
    version: 1,
}));
