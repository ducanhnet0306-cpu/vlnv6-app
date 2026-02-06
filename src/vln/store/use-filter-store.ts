import { create } from 'zustand';
import { FILTER_ID_CONTRACT_TYPE, FILTER_ID_EDUCATION, FILTER_ID_EXPERIENCE, FILTER_ID_SALARY } from '@/constants/filter';
import { GetJobsParams } from '@/services/job-service';
import { LocationResponse } from '@/types/location-dto';

interface FilterState {
    // Tìm kiếm
    searchKeyword: string;
    searchModalVisible: boolean;

    // Địa điểm
    selectedLocation: string;
    locationModalVisible: boolean;
    selectedProvince: string;
    selectedDistrict: string | null;
    selectedCityId: number | null;
    selectedDistrictId: number | null;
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

    setSelectedLocation: (location: string) => void;
    setLocationModalVisible: (visible: boolean) => void;
    setSelectedProvince: (province: string) => void;
    setSelectedDistrict: (district: string | null) => void;
    setSelectedCityId: (cityId: number | null) => void;
    setSelectedDistrictId: (districtId: number | null) => void;
    setAvailableDistricts: (districts: string[]) => void;

    setFilterModalVisible: (visible: boolean) => void;
    setSelectedIndustry: (industry: string | null) => void;
    setSelectedSalary: (salary: string | null) => void;
    setSelectedJobType: (jobType: string | null) => void;
    setSalaryMinInput: (value: string) => void;
    setSalaryMaxInput: (value: string) => void;
    setSalarySelectedRange: (value: string | null) => void;
    setEducationLevel: (levels: string[]) => void;
    setExperience: (exp: string[]) => void;

    setAppliedFilters: (filters: any) => void;
    removeFilter: (type: string, value: string) => void;
    resetFilters: () => void;
    resetSalary: () => void;

    setSortBy: (sort: string) => void;

    buildJobListParams: (
        params: GetJobsParams,
        filterConfigData: any,
        filtersData: any,
        locationsData: LocationResponse | null | undefined,
        snapshot?: {
            appliedFilters: any | null;
            salaryMinInput: string;
            salaryMaxInput: string;
            selectedProvince: string;
            selectedDistrict: string | null;
            selectedLocation: string;
            selectedCityId: number | null;
            selectedDistrictId: number | null;
        }
    ) => { filterParams: GetJobsParams; hasFilterParams: boolean };

    resetLocation: () => void;
}

export const useFilterStore = create<FilterState>((set, get) => ({
    // Trạng thái ban đầu
    searchKeyword: '',
    searchModalVisible: false,

    selectedLocation: 'Toàn quốc',
    locationModalVisible: false,
    selectedProvince: 'Toàn quốc',
    selectedDistrict: null,
    selectedCityId: null,
    selectedDistrictId: null,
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

    appliedFilters: null,
    sortBy: '0',

    // Hành động
    setSearchKeyword: (keyword) => set({ searchKeyword: keyword }),
    setSearchModalVisible: (visible) => set({ searchModalVisible: visible }),

    setSelectedLocation: (location) => set({ selectedLocation: location }),
    setLocationModalVisible: (visible) => set({ locationModalVisible: visible }),
    setSelectedProvince: (province) => set({ selectedProvince: province }),
    setSelectedDistrict: (district) => set({ selectedDistrict: district }),
    setSelectedCityId: (cityId) => set({ selectedCityId: cityId }),
    setSelectedDistrictId: (districtId) => set({ selectedDistrictId: districtId }),
    setAvailableDistricts: (districts) => set({ availableDistricts: districts }),

    setFilterModalVisible: (visible) => set({ filterModalVisible: visible }),
    setSelectedIndustry: (industry) => set({ selectedIndustry: industry }),
    setSelectedSalary: (salary) => set({ selectedSalary: salary }),
    setSelectedJobType: (jobType) => set({ selectedJobType: jobType }),
    setSalaryMinInput: (value) => set({ salaryMinInput: value }),
    setSalaryMaxInput: (value) => set({ salaryMaxInput: value }),
    setSalarySelectedRange: (value) => set({ salarySelectedRange: value }),
    setEducationLevel: (levels) => set({ educationLevel: levels }),
    setExperience: (exp) => set({ experience: exp }),

    setAppliedFilters: (filters) => set({ appliedFilters: filters }),

    removeFilter: (type, value) => set((state) => {
        if (!state.appliedFilters) return state;

        const updatedFilters = { ...state.appliedFilters };

        if (type === 'industry') updatedFilters.industry = null;
        else if (type === 'salary') updatedFilters.salary = null;
        else if (type === 'jobType') updatedFilters.jobType = null;
        else if (type === 'education') {
            updatedFilters.educationLevel = updatedFilters.educationLevel.filter((item: string) => item !== value);
        }
        else if (type === 'experience') {
            updatedFilters.experience = updatedFilters.experience.filter((item: string) => item !== value);
        }

        return { appliedFilters: updatedFilters };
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

    buildJobListParams: (params, filterConfigData, filtersData, locationsData, snapshot) => {
        const source = snapshot ?? get();
        const {
            appliedFilters,
            salaryMinInput,
            salaryMaxInput,
            selectedProvince,
            selectedDistrict,
            selectedLocation,
            selectedCityId,
            selectedDistrictId,
        } = source;

        const configRoot = (filterConfigData as any)?.filters
            ? (filterConfigData as any)
            : (filterConfigData as any)?.data?.filters
                ? (filterConfigData as any).data
                : null;
        const filterMap = configRoot?.filters && typeof configRoot.filters === 'object' ? configRoot.filters : {};
        const educationConfig = filterMap[FILTER_ID_EDUCATION.toString()] || filterMap[FILTER_ID_EDUCATION] || null;
        const experienceConfig = filterMap[FILTER_ID_EXPERIENCE.toString()] || filterMap[FILTER_ID_EXPERIENCE] || null;
        const contractTypeConfig = filterMap[FILTER_ID_CONTRACT_TYPE.toString()] || filterMap[FILTER_ID_CONTRACT_TYPE] || null;
        const salaryConfig = filterMap[FILTER_ID_SALARY.toString()] || filterMap[FILTER_ID_SALARY] || null;

        const linkItems = Array.isArray((filtersData as any)?.links)
            ? (filtersData as any).links
            : Array.isArray((filtersData as any)?.data?.links)
                ? (filtersData as any).data.links
                : [];

        const normalizeNumber = (value: string) => {
            const cleaned = value.replace(/[^0-9]/g, '');
            return cleaned ? Number(cleaned) : undefined;
        };

        const getIdsFromNames = (items: Array<{ id?: number; name?: string }>, names: string[] | undefined) => {
            if (!names || names.length === 0) return undefined;
            const ids = items
                .filter((item) => item.name && names.includes(item.name))
                .map((item) => item.id)
                .filter((id): id is number => typeof id === 'number');
            return ids.length > 0 ? ids : undefined;
        };

        const selectedIndustryId = appliedFilters?.industry
            ? linkItems.find((item: { id?: number; name?: string }) => item.name === appliedFilters.industry)?.id
            : undefined;

        const selectedContractTypeId = appliedFilters?.jobType
            ? contractTypeConfig?.items?.find((item: { id?: number; name?: string }) => item.name === appliedFilters.jobType)?.id
            : undefined;

        const educationIds = getIdsFromNames(educationConfig?.items || [], appliedFilters?.educationLevel);
        const experienceIds = getIdsFromNames(experienceConfig?.items || [], appliedFilters?.experience);

        const matchedRange = salaryConfig?.ranges?.find((range: { name?: string }) => range.name === appliedFilters?.salary);
        const salaryFrom = normalizeNumber(salaryMinInput) ?? matchedRange?.from;
        const salaryTo = normalizeNumber(salaryMaxInput) ?? matchedRange?.to;

        const locationIdFromName = (name?: string | null) => {
            if (!name || !locationsData) return undefined;
            const entries = Object.values(locationsData) as Array<{ id?: number; name?: string } | null>;
            return entries.find((location) => location?.name === name)?.id;
        };

        const selectedCityName = selectedProvince && selectedProvince !== 'Toàn quốc'
            ? selectedProvince
            : selectedDistrict
                ? undefined
                : selectedLocation;
        const cityId = selectedCityId ?? locationIdFromName(selectedCityName);
        const districtId = selectedDistrictId ?? locationIdFromName(selectedDistrict || undefined);

        const filterParams: GetJobsParams = {
            ...params,
            city_id: districtId ? undefined : cityId,
            district_id: districtId,
            job_type: selectedIndustryId,
            contract_type: selectedContractTypeId,
            education: educationIds ? educationIds.join(',') : undefined,
            experience: experienceIds ? experienceIds.join(',') : undefined,
            salary_from: salaryFrom,
            salary_to: salaryTo,
        };

        const hasFilterParams = Boolean(
            filterParams.city_id ||
            filterParams.district_id ||
            filterParams.job_type ||
            filterParams.contract_type ||
            filterParams.education ||
            filterParams.experience ||
            filterParams.salary_from ||
            filterParams.salary_to
        );

        return { filterParams, hasFilterParams };
    },

    resetLocation: () => set({
        selectedProvince: 'Toàn quốc',
        selectedDistrict: null,
        selectedLocation: 'Toàn quốc',
        selectedCityId: null,
        selectedDistrictId: null,
        availableDistricts: [],
    }),
}));
