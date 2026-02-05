import { create } from 'zustand';

interface FilterState {
    // Tìm kiếm
    searchKeyword: string;
    searchModalVisible: boolean;

    // Địa điểm
    selectedLocation: string;
    locationModalVisible: boolean;
    selectedProvince: string;
    selectedDistrict: string | null;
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
    sortBy: 'newest' | 'salary' | 'relevant';

    // Hành động
    setSearchKeyword: (keyword: string) => void;
    setSearchModalVisible: (visible: boolean) => void;

    setSelectedLocation: (location: string) => void;
    setLocationModalVisible: (visible: boolean) => void;
    setSelectedProvince: (province: string) => void;
    setSelectedDistrict: (district: string | null) => void;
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

    setSortBy: (sort: 'newest' | 'salary' | 'relevant') => void;

    resetLocation: () => void;
}

export const useFilterStore = create<FilterState>((set) => ({
    // Trạng thái ban đầu
    searchKeyword: '',
    searchModalVisible: false,

    selectedLocation: 'Toàn quốc',
    locationModalVisible: false,
    selectedProvince: 'Toàn quốc',
    selectedDistrict: null,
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
    sortBy: 'newest',

    // Hành động
    setSearchKeyword: (keyword) => set({ searchKeyword: keyword }),
    setSearchModalVisible: (visible) => set({ searchModalVisible: visible }),

    setSelectedLocation: (location) => set({ selectedLocation: location }),
    setLocationModalVisible: (visible) => set({ locationModalVisible: visible }),
    setSelectedProvince: (province) => set({ selectedProvince: province }),
    setSelectedDistrict: (district) => set({ selectedDistrict: district }),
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

    resetLocation: () => set({
        selectedProvince: 'Toàn quốc',
        selectedDistrict: null,
        selectedLocation: 'Toàn quốc',
        availableDistricts: [],
    }),
}));
