import { useReducer, useCallback, useMemo } from 'react';

/**
 * Generic filter action types
 */
type FilterAction<T> =
  | { type: 'SET_FIELD'; field: keyof T; value: T[keyof T] }
  | { type: 'SET_MULTIPLE'; payload: Partial<T> }
  | { type: 'RESET'; payload: Partial<T> };

/**
 * Generic filter reducer
 */
function createFilterReducer<T>() {
  return (state: T, action: FilterAction<T>): T => {
    switch (action.type) {
      case 'SET_FIELD':
        return { ...state, [action.field]: action.value };
      
      case 'SET_MULTIPLE':
        return { ...state, ...action.payload };
      
      case 'RESET':
        return action.payload as T || state;
      
      default:
        return state;
    }
  };
}

/**
 * Options for useFilters hook
 */
interface UseFiltersOptions<T> {
  initialFilters: T;
  onLoad?: (params: Record<string, string | string[]>) => T;
  onFilterChange?: (filters: T) => void;
}

/**
 * Return type of useFilters hook
 */
interface UseFiltersReturn<T> {
  filters: T;
  setField: <K extends keyof T>(field: K, value: T[K]) => void;
  setMultiple: (updates: Partial<T>) => void;
  resetFilter: () => void;
  hasActiveFilters: boolean;
}

/**
 * Generic useFilters hook
 * @template T - The filter type
 */
export function useSearchFilters<T extends Record<string, any>>({
  initialFilters,
  onFilterChange,
}: UseFiltersOptions<T>): UseFiltersReturn<T> {

  // Create reducer for this specific type
  const filterReducer = useMemo(() => createFilterReducer<T>(), []);

  const [filters, dispatch] = useReducer(filterReducer, initialFilters);

  // Set single field
  const setField = useCallback(
    <K extends keyof T>(field: K, value: T[K]) => {
      dispatch({ type: 'SET_FIELD', field, value });
      
      // Callback with updated filters
      if (onFilterChange) {
        const updatedFilters = { ...filters, [field]: value };
        onFilterChange(updatedFilters);
      }
    },
    [filters, onFilterChange]
  );

  // Set multiple fields at once
  const setMultiple = useCallback(
    (updates: Partial<T>) => {
      dispatch({ type: 'SET_MULTIPLE', payload: updates });
      
      // Callback with updated filters
      if (onFilterChange) {
        const updatedFilters = { ...filters, ...updates };
        onFilterChange(updatedFilters);
      }
    },
    [filters, onFilterChange]
  );

  // Reset to initial filters
  const resetFilter = useCallback(() => {
    dispatch({ type: 'RESET', payload: initialFilters });
    
    if (onFilterChange) {
      onFilterChange(initialFilters);
    }
  }, [initialFilters, onFilterChange]);

  // Check if any filter is active (not undefined/null/empty)
  const hasActiveFilters = useMemo(() => {
    return Object.entries(filters).some(([key, value]) => {
      // Skip if it's the same as initial value
      if (initialFilters[key as keyof T] === value) return false;
      
      // Check if value is "active"
      if (value === undefined || value === null || value === '') return false;
      if (Array.isArray(value) && value.length === 0) return false;
      if (typeof value === 'object' && Object.keys(value).length === 0) return false;
      
      return true;
    });
  }, [filters, initialFilters]);

  return {
    filters,
    setField,
    setMultiple,
    resetFilter,
    hasActiveFilters,
  };
}