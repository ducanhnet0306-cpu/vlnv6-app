import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AppliedFilters, RecentKeyword } from '@/types/filter-dto';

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
    gender: number | null;

    // Bộ lọc đã áp dụng
    appliedFilters: AppliedFilters | null;

    // Lịch sử tìm kiếm gần đây (tối đa 5 mục, lưu trên thiết bị)
    recentKeywords: RecentKeyword[];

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

    setGender: (value: number | null) => void;

    setAppliedFilters: (filters: AppliedFilters) => void;
    addRecentKeyword: (entry: RecentKeyword) => void;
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

type PersistedStore = {
    state?: Record<string, any>;
    version?: number;
};

const filterStorage = {
    getItem: async (name: string) => SecureStore.getItemAsync(name),
    setItem: async (name: string, value: string) => SecureStore.setItemAsync(name, value),
    removeItem: async (name: string) => SecureStore.deleteItemAsync(name),
};

export const FILTER_STORE_KEY = 'filter-store';

export async function clearPersistedFields(fields: string[]) {
    const raw = await SecureStore.getItemAsync(FILTER_STORE_KEY);
    if (!raw) return;

    try {
        const parsed: PersistedStore = JSON.parse(raw);
        const state = parsed.state;
        if (!state) return;
        let hasChanged = false;

        fields.forEach((field) => {
            if (field in state) {
                delete state[field];
                hasChanged = true;
            }
        });

        // chỉ save lại nếu có thay đổi
        if (hasChanged) {
            await SecureStore.setItemAsync(
                FILTER_STORE_KEY,
                JSON.stringify(parsed)
            );
        }
    } catch {
        // ignore invalid JSON
    }
}

// Hàm này gọi để xóa data của 1 hoặc nhiều trường trên secure storage một lần duy nhất
export async function cleanupFieldsOnce(fields: string[]) {
    const flagKey = `filter-store-cleaned-${[...fields].sort().join('-')}`;
    const alreadyCleaned = await SecureStore.getItemAsync(flagKey);
    if (alreadyCleaned === 'true') return;
    await clearPersistedFields(fields);
    await SecureStore.setItemAsync(flagKey, 'true');
}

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
    gender: null,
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

    addRecentKeyword: (entry) => set((state) => {
        const trimmed = entry.keyword.trim();
        if (!trimmed) return state;
        // Loại bỏ trùng lặp theo keyword, prepend mục mới, giữ tối đa 5.
        const next = [
            { ...entry, keyword: trimmed },
            ...state.recentKeywords.filter((r) => r.keyword !== trimmed),
        ].slice(0, 5);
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
        } else if (type === 'gender') {
            updatedFilters.gender = null;
            nextState.gender = null;
        } else if (type === 'location' || type === 'province') {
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
        gender: null,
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
            salarySelectedRange: af?.salarySelectedRange ?? null,
            educationLevel: af?.educationLevel ?? [],
            experience: af?.experience ?? [],
            gender: af?.gender ?? null,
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
    version: 4,
    migrate: (persistedState: unknown, version: number) => {
        const s = persistedState as Record<string, unknown>;
        if (version < 3) {
            // Xóa data 1 hoặc nhiều trường cũ một lần khi nâng version, nhưng vẫn persist từ lần ghi tiếp theo.
            s.recentKeywords = [];
        }
        if (version < 4) {
            const appliedFilters = s.appliedFilters as Record<string, unknown> | undefined;
            if (appliedFilters && typeof appliedFilters.gender === 'string') {
                appliedFilters.gender = null;
            }
        }
        return s;
    },
}));
