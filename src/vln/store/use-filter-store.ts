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
    educationLevel: string | null;
    experience: string | null;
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
    setEducationLevel: (level: string | null) => void;
    setExperience: (exp: string | null) => void;

    setGender: (value: number | null) => void;

    setAppliedFilters: (filters: AppliedFilters) => void;
    addRecentKeyword: (entry: RecentKeyword) => void;
    removeFilter: (type: string, value: string) => void;
    resetFilters: () => void;
    resetSalary: () => void;
    // Khởi tạo lại draft fields từ appliedFilters — gọi khi modal mở hoặc đóng mà không apply.
    // options.syncKeyword: true → cũng sync searchKeyword (chỉ dùng cho basic filter modal).
    syncDraftFromApplied: (options?: { syncKeyword?: boolean }) => void;

    setSortBy: (sort: string) => void;

    openAdvancedFilter: () => void;
    closeAdvancedFilter: () => void;
    openBasicFilter: () => void;
    closeBasicFilter: () => void;

    resetLocation: () => void;

    // Commit bộ lọc nâng cao — đóng modal + ghi appliedFilters trong một batch.
    commitAdvancedFilters: (committed: AppliedFilters) => void;

    // Áp dụng keyword search — reset toàn bộ draft + ghi appliedFilters + đóng cả hai modal.
    applyKeywordSearch: (payload: {
        keyword: string;
        industry: string | null;
        location: AppliedFilters['location'];
    }) => void;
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
    educationLevel: null,
    experience: null,
    gender: null,
    // Chứa bộ lọc ngành nghề, mức lương, loại hình công việc, trình độ học vấn, kinh nghiệm đã áp dụng
    appliedFilters: null,
    recentKeywords: [],
    sortBy: '0',
    advancedFilterVisible: false,
    basicFilterVisible: false,

    // Hành động
    setSearchKeyword: (keyword) => set((s) => s.searchKeyword === keyword ? s : { searchKeyword: keyword }),
    setLocationSelection: (payload) => set((s) => {
        const provinceName = payload.provinceName ?? 'Toàn quốc';
        const districtName = payload.districtName ?? null;
        const wardName = payload.wardName ?? null;
        const provinceId = payload.provinceId ?? null;
        const districtId = payload.districtId ?? null;
        const wardId = payload.wardId ?? null;
        const next = provinceName && provinceName !== 'Toàn quốc'
            ? {
                province: { id: provinceId, name: provinceName },
                district: districtName ? { id: districtId, name: districtName } : null,
                ward: wardName ? { id: wardId, name: wardName } : null,
            }
            : null;
        // Guard: so sánh từng field → không tạo object mới nếu location không đổi.
        const cur = s.location;
        if (next === null && cur === null) return s;
        if (
            next !== null && cur !== null &&
            cur.province?.id === next.province?.id &&
            cur.province?.name === next.province?.name &&
            cur.district?.id === next.district?.id &&
            cur.district?.name === next.district?.name &&
            cur.ward?.id === next.ward?.id &&
            cur.ward?.name === next.ward?.name
        ) return s;
        return { location: next };
    }),

    setSelectedIndustry: (industry) => set((s) => s.selectedIndustry === industry ? s : { selectedIndustry: industry }),
    setSelectedSalary: (salary) => set((s) => s.selectedSalary === salary ? s : { selectedSalary: salary }),
    setSelectedJobType: (jobType) => set((s) => s.selectedJobType === jobType ? s : { selectedJobType: jobType }),
    setSalaryMinInput: (value) => set((s) => s.salaryMinInput === value ? s : { salaryMinInput: value }),
    setSalaryMaxInput: (value) => set((s) => s.salaryMaxInput === value ? s : { salaryMaxInput: value }),
    setSalarySelectedRange: (value) => set((s) => s.salarySelectedRange === value ? s : { salarySelectedRange: value }),
    setEducationLevel: (level) => set((s) => s.educationLevel === level ? s : { educationLevel: level }),
    setExperience: (exp) => set((s) => s.experience === exp ? s : { experience: exp }),

    setGender: (value) => set((s) => s.gender === value ? s : { gender: value }),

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
            updatedFilters.location = null;
            nextState.location = null;
        } else if (type === 'education') {
            updatedFilters.educationLevel = null;
            nextState.educationLevel = null;
        } else if (type === 'experience') {
            updatedFilters.experience = null;
            nextState.experience = null;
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

    resetFilters: () => set((s) => {
        if (
            s.selectedIndustry === null && s.selectedSalary === null &&
            s.selectedJobType === null && s.salaryMinInput === '' &&
            s.salaryMaxInput === '' && s.salarySelectedRange === null &&
            s.educationLevel === null && s.experience === null &&
            s.gender === null && s.appliedFilters === null && s.location === null
        ) return s;
        return {
            selectedIndustry: null,
            selectedSalary: null,
            selectedJobType: null,
            salaryMinInput: '',
            salaryMaxInput: '',
            salarySelectedRange: null,
            educationLevel: null,
            experience: null,
            gender: null,
            appliedFilters: null,
            location: null,
        };
    }),

    resetSalary: () => set((s) => {
        if (s.salaryMinInput === '' && s.salaryMaxInput === '' && s.salarySelectedRange === null) return s;
        return { salaryMinInput: '', salaryMaxInput: '', salarySelectedRange: null };
    }),

    syncDraftFromApplied: (options) => set((s) => {
        const af = s.appliedFilters;
        const nextIndustry = af?.industry ?? null;
        const nextSalary = af?.salary ?? null;
        const nextJobType = af?.jobType ?? null;
        const nextSalaryMin = af?.salaryMinInput ?? '';
        const nextSalaryMax = af?.salaryMaxInput ?? '';
        const nextSalaryRange = af?.salarySelectedRange ?? null;
        const nextEdu = af?.educationLevel ?? null;
        const nextExp = af?.experience ?? null;
        const nextGender = af?.gender ?? null;
        const nextLocation = af?.location ?? null;
        const syncKeyword = !!options?.syncKeyword;
        const nextKeyword = syncKeyword ? (af?.keyword ?? '') : null;
        // Guard: location so sánh bằng reference — nếu appliedFilters không đổi thì reference cũng không đổi.
        if (
            s.selectedIndustry === nextIndustry &&
            s.selectedSalary === nextSalary &&
            s.selectedJobType === nextJobType &&
            s.salaryMinInput === nextSalaryMin &&
            s.salaryMaxInput === nextSalaryMax &&
            s.salarySelectedRange === nextSalaryRange &&
            s.educationLevel === nextEdu &&
            s.experience === nextExp &&
            s.gender === nextGender &&
            s.location === nextLocation &&
            (!syncKeyword || s.searchKeyword === nextKeyword)
        ) return s;
        const base = {
            selectedIndustry: nextIndustry,
            selectedSalary: nextSalary,
            selectedJobType: nextJobType,
            salaryMinInput: nextSalaryMin,
            salaryMaxInput: nextSalaryMax,
            salarySelectedRange: nextSalaryRange,
            educationLevel: nextEdu,
            experience: nextExp,
            gender: nextGender,
            location: nextLocation,
        };
        return syncKeyword ? { ...base, searchKeyword: nextKeyword! } : base;
    }),

    setSortBy: (sort) => set((s) => s.sortBy === sort ? s : { sortBy: sort }),

    openAdvancedFilter: () => set((state) => (
        state.advancedFilterVisible ? state : { advancedFilterVisible: true }
    )),
    closeAdvancedFilter: () => set((state) => (
        state.advancedFilterVisible ? { advancedFilterVisible: false } : state
    )),
    openBasicFilter: () => set((state) => (
        state.basicFilterVisible ? state : { basicFilterVisible: true }
    )),
    closeBasicFilter: () => set((state) => (
        state.basicFilterVisible ? { basicFilterVisible: false } : state
    )),

    resetLocation: () => set((s) => s.location === null ? s : { location: null }),

    commitAdvancedFilters: (committed) => set({
        advancedFilterVisible: false,
        selectedSalary: committed.salary ?? null,
        appliedFilters: committed,
    }),

    applyKeywordSearch: (payload) => set((s) => {
        const trimmed = payload.keyword.trim();
        if (!trimmed) return s;
        const nextRecentKeywords = [
            { keyword: trimmed, industry: payload.industry, location: payload.location },
            ...s.recentKeywords.filter((r) => r.keyword !== trimmed),
        ].slice(0, 5);
        return {
            // Reset draft fields
            selectedIndustry: null,
            selectedSalary: null,
            selectedJobType: null,
            salaryMinInput: '',
            salaryMaxInput: '',
            salarySelectedRange: null,
            educationLevel: null,
            experience: null,
            gender: null,
            location: payload.location,
            // Apply filters — chỉ giữ 3 field thuộc basic scope
            appliedFilters: {
                keyword: trimmed,
                industry: payload.industry,
                location: payload.location,
                locationLabel: null,
                salary: null,
                salaryMinInput: '',
                salaryMaxInput: '',
                salarySelectedRange: null,
                jobType: null,
                educationLevel: null,
                experience: null,
                gender: null,
            },
            recentKeywords: nextRecentKeywords,
            basicFilterVisible: false,
            advancedFilterVisible: false,
        };
    }),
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
        gender: state.gender,
        appliedFilters: state.appliedFilters,
        recentKeywords: state.recentKeywords,
        sortBy: state.sortBy,
        searchKeyword: state.searchKeyword,
    }),
    version: 5,
    migrate: (persistedState: unknown, version: number) => {
        const s = persistedState as Record<string, unknown>;
        if (version < 3) {
            s.recentKeywords = [];
        }
        if (version < 4) {
            const af4 = s.appliedFilters as Record<string, unknown> | undefined;
            if (af4 && typeof af4.gender === 'string') af4.gender = null;
        }
        if (version < 5) {
            // educationLevel, experience: migrate array → single value (first element or null)
            if (Array.isArray(s.educationLevel)) {
                s.educationLevel = (s.educationLevel as string[])[0] ?? null;
            }
            if (Array.isArray(s.experience)) {
                s.experience = (s.experience as string[])[0] ?? null;
            }
            const af5 = s.appliedFilters as Record<string, unknown> | undefined;
            if (af5) {
                if (Array.isArray(af5.educationLevel)) {
                    af5.educationLevel = (af5.educationLevel as string[])[0] ?? null;
                }
                if (Array.isArray(af5.experience)) {
                    af5.experience = (af5.experience as string[])[0] ?? null;
                }
            }
        }
        return s;
    },
}));
