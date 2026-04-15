import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

// ─── Types ────────────────────────────────────────────────────────────────────

interface SearchFilters {
    keyword: string;
    location: string;
    category: string;
    salaryRange: [number, number] | null;
}

interface SearchState extends SearchFilters {
    setKeyword: (v: string) => void;
    setFilters: (filters: Partial<SearchFilters>) => void;
    resetFilters: () => void;
}

// ─── Storage ──────────────────────────────────────────────────────────────────

const searchStorage = {
    getItem: (name: string) => SecureStore.getItemAsync(name),
    setItem: (name: string, value: string) => SecureStore.setItemAsync(name, value),
    removeItem: (name: string) => SecureStore.deleteItemAsync(name),
};

// ─── Initial state ────────────────────────────────────────────────────────────

const INITIAL_FILTERS: SearchFilters = {
    keyword: '',
    location: '',
    category: '',
    salaryRange: null,
};

// ─── Store ────────────────────────────────────────────────────────────────────

export const useSearchStore = create<SearchState>()(
    persist(
        (set) => ({
            ...INITIAL_FILTERS,
            setKeyword: (keyword) => set({ keyword }),
            setFilters: (filters) => set((s) => ({ ...s, ...filters })),
            resetFilters: () => set(INITIAL_FILTERS),
        }),
        {
            name: 'search-store',
            storage: createJSONStorage(() => searchStorage),
            // Only persist the filter values, not the action functions
            partialize: (s) => ({
                keyword: s.keyword,
                location: s.location,
                category: s.category,
                salaryRange: s.salaryRange,
            }),
        },
    ),
);

// ─── Computed selector ────────────────────────────────────────────────────────
// Use separate selectors (not destructuring) to prevent unnecessary re-renders.

export const useActiveFiltersCount = () =>
    useSearchStore((s) => {
        let count = 0;
        if (s.keyword) count++;
        if (s.location) count++;
        if (s.category) count++;
        if (s.salaryRange) count++;
        return count;
    });
