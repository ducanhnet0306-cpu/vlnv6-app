import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AppliedFilters } from '@/types/filter-dto';

interface FilterState {
    // Tìm kiếm
    searchKeyword: string;

    // Địa điểm
    location: {
        province: { id: number | null; name: string } | null;
        district: { id: number | null; name: string } | null;
        ward: { id: number | null; name: string } | null;
    } | null;

    // Bộ lọc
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
    appliedFilters: AppliedFilters | null;

    // Lịch sử tìm kiếm gần đây (tối đa 5 từ khóa, lưu trên thiết bị)
    recentKeywords: string[];

    // Sắp xếp
    sortBy: string;

    // Modal visibility (transient UI — NOT persisted)
    advancedFilterVisible: boolean;
    basicFilterVisible: boolean;

    // Hành động
    setSearchKeyword: (keyword: string) => void;

    setLocationSelection: (payload: {
        provinceName?: string | null;
        provinceId?: number | null;
        districtName?: string | null;
        districtId?: number | null;
        wardName?: string | null;
        wardId?: number | null;
    }) => void;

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

    setAppliedFilters: (filters: AppliedFilters) => void;
    addRecentKeyword: (keyword: string) => void;
    removeFilter: (type: string, value: string) => void;
    resetFilters: () => void;
    resetSalary: () => void;
    // Khởi tạo lại draft fields từ appliedFilters — gọi khi modal mở hoặc đóng mà không apply.
    syncDraftFromApplied: () => void;

    setSortBy: (sort: string) => void;

    openAdvancedFilter: () => void;
    closeAdvancedFilter: () => void;
    openBasicFilter: () => void;
    closeBasicFilter: () => void;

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

    location: null,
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
    recentKeywords: [],
    sortBy: '0',
    advancedFilterVisible: false,
    basicFilterVisible: false,

    // Hành động
    setSearchKeyword: (keyword) => set({ searchKeyword: keyword }),
    setLocationSelection: (payload) => set(() => {
        const provinceName = payload.provinceName ?? 'Toàn quốc';
        const districtName = payload.districtName ?? null;
        const wardName = payload.wardName ?? null;
        const provinceId = payload.provinceId ?? null;
        const districtId = payload.districtId ?? null;
        const wardId = payload.wardId ?? null;
        const location = provinceName && provinceName !== 'Toàn quốc'
            ? {
                province: { id: provinceId, name: provinceName },
                district: districtName ? { id: districtId, name: districtName } : null,
                ward: wardName ? { id: wardId, name: wardName } : null,
            }
            : null;
        return { location };
    }),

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

    addRecentKeyword: (keyword) => set((state) => {
        const trimmed = keyword.trim();
        if (!trimmed) return state;
        // Loại bỏ trùng lặp, prepend từ khóa mới, giữ tối đa 5.
        const next = [trimmed, ...state.recentKeywords.filter((k) => k !== trimmed)].slice(0, 5);
        return { recentKeywords: next };
    }),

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
        } else if (type === 'location') {
            // Xóa toàn bộ location (cả tỉnh lẫn quận) chỉ bằng một action.
            updatedFilters.location = { province: null, district: null, ward: null };
            nextState.location = null;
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
            updatedFilters.location = { province: null, district: null, ward: null };
            nextState.location = null;
        }
        else if (type === 'district') {
            updatedFilters.location = {
                province: updatedFilters.location?.province ?? null,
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

    syncDraftFromApplied: () => set((state) => {
        const af = state.appliedFilters;
        return {
            selectedIndustry: af?.industry ?? null,
            selectedSalary: af?.salary ?? null,
            selectedJobType: af?.jobType ?? null,
            salaryMinInput: af?.salaryMinInput ?? '',
            salaryMaxInput: af?.salaryMaxInput ?? '',
            salarySelectedRange: af?.salary ?? null,
            educationLevel: af?.educationLevel ?? [],
            experience: af?.experience ?? [],
            gender: af?.gender ?? '',
            location: af?.location ?? null,
            searchKeyword: af?.keyword ?? '',
        };
    }),

    setSortBy: (sort) => set({ sortBy: sort }),

    openAdvancedFilter: () => set({ advancedFilterVisible: true }),
    closeAdvancedFilter: () => set({ advancedFilterVisible: false }),
    openBasicFilter: () => set({ basicFilterVisible: true }),
    closeBasicFilter: () => set({ basicFilterVisible: false }),

    resetLocation: () => set({ location: null }),
}), {
    name: 'filter-store',
    storage: createJSONStorage(() => filterStorage),
    partialize: (state) => ({
        // Các state UI sử dụng để điều khiển hiển thị (modal visibility, picker options) sẽ không được lưu persist.
        location: state.location,
        selectedIndustry: state.selectedIndustry,
        selectedSalary: state.selectedSalary,
        selectedJobType: state.selectedJobType,
        educationLevel: state.educationLevel,
        experience: state.experience,
        appliedFilters: state.appliedFilters,
        recentKeywords: state.recentKeywords,
        sortBy: state.sortBy,
        searchKeyword: state.searchKeyword,
    }),
    version: 1,
}));
