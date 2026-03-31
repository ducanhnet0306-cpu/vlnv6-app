import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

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
        ward: { id: number | null; name: string } | null;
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
    gender: string;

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
        wardName?: string | null;
        wardId?: number | null;
    }) => void;

    setFilterModalVisible: (visible: boolean) => void;
    setSelectedIndustry: (industry: string | null) => void;
    setSelectedSalary: (salary: string | null) => void;
    setSelectedJobType: (jobType: string | null) => void;
    setSalaryMinInput: (value: string) => void;
    setSalaryMaxInput: (value: string) => void;
    setSalarySelectedRange: (value: string | null) => void;
    // Hàm setter chấp nhận một mảng mới hoặc một hàm cập nhật giống state của React
    setEducationLevel: (levels: string[] | ((prev: string[]) => string[])) => void;
    setExperience: (exp: string[] | ((prev: string[]) => string[])) => void;

    setGender: (value: string) => void;

    setAppliedFilters: (filters: any) => void;
    removeFilter: (type: string, value: string) => void;
    resetFilters: () => void;
    resetSalary: () => void;

    setSortBy: (sort: string) => void;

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
    gender: '',
    // Chứa bộ lọc ngành nghề, mức lương, loại hình công việc, trình độ học vấn, kinh nghiệm đã áp dụng
    appliedFilters: null,
    sortBy: '0',

    // Hành động
    setSearchKeyword: (keyword) => set({ searchKeyword: keyword }),
    setSearchModalVisible: (visible) => set({ searchModalVisible: visible }),
    setLocationModalVisible: (visible) => set({ locationModalVisible: visible }),
    setAvailableDistricts: (districts) => set({ availableDistricts: districts }),
    setLocationSelection: (payload) => set(() => {
        const provinceName = payload.provinceName ?? 'Toàn quốc';
        const districtName = payload.districtName ?? null;
        const wardName = payload.wardName ?? null;
        const provinceId = payload.provinceId ?? null;
        const districtId = payload.districtId ?? null;
        const wardId = payload.wardId ?? null;
        const selectedLocation =
            wardName ||
            districtName ||
            (provinceName && provinceName !== 'Toàn quốc' ? provinceName : 'Toàn quốc');
        const location = provinceName && provinceName !== 'Toàn quốc'
            ? {
                province: { id: provinceId, name: provinceName },
                district: districtName ? { id: districtId, name: districtName } : null,
                ward: wardName ? { id: wardId, name: wardName } : null,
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

    setGender: (value) => set({ gender: value }),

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
        else if (type === 'province') {
            updatedFilters.location = {
                ...updatedFilters.location,
                province: null,
                district: null,
                ward: null,
            };
            nextState.selectedLocation = 'Toàn quốc';
            nextState.location = null;
        }
        else if (type === 'district') {
            updatedFilters.location = {
                ...updatedFilters.location,
                district: null,
                ward: null,
            };
            nextState.location = state.location
                ? {
                    ...state.location,
                    district: null,
                    ward: null,
                }
                : null;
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
        gender: '',
        appliedFilters: null,
        location: null,
    }),

    resetSalary: () => set({
        salaryMinInput: '',
        salaryMaxInput: '',
        salarySelectedRange: null,
    }),

    setSortBy: (sort) => set({ sortBy: sort }),

    resetLocation: () => set({
        selectedLocation: 'Toàn quốc',
        location: null,
        availableDistricts: [],
    }),
}), {
    name: 'filter-store',
    storage: createJSONStorage(() => filterStorage),
    partialize: (state) => ({
        // Các state UI sử dụng để điều khiển hiển thị (modal visibility, picker options) sẽ không được lưu persist.
        selectedLocation: state.selectedLocation,
        location: state.location,
        selectedIndustry: state.selectedIndustry,
        selectedSalary: state.selectedSalary,
        selectedJobType: state.selectedJobType,
        educationLevel: state.educationLevel,
        experience: state.experience,
        appliedFilters: state.appliedFilters,
        sortBy: state.sortBy,
        searchKeyword: state.searchKeyword,
    }),
    version: 1,
}));
