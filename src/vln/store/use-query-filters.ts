import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';

/**
 * Parser functions cho từng type
 */
const parsers = {
  string: (value: string | undefined) => value,
  number: (value: string | undefined) => value ? Number(value) : undefined,
  boolean: (value: string | undefined) => value === 'true',
  json: <T>(value: string | undefined): T | undefined => {
    if (!value) return undefined;
    try {
      return JSON.parse(decodeURIComponent(value));
    } catch {
      return undefined;
    }
  },
};

type FilterDataType = 'string' | 'number' | 'boolean' | 'json';

/**
 * Schema để define cách parse từng field
 */
export interface FilterSchema<T> {
  [K: string]: {
    type: FilterDataType;
    defaultValue?: any;
    transform?: (value: any) => any;
  };
}

/**
 * Hook để parse URL params thành filters
 */
export function useQueryFilters<T extends Record<string, any>>(
  schema: FilterSchema<T>,
  defaultFilters: T
): T {
  const searchParams = useLocalSearchParams();

  const filters = useMemo(() => {
    const result: Partial<T> = { ...defaultFilters };

    Object.entries(schema).forEach(([key, config]) => {
      const urlValue = searchParams[key];
      
      if (urlValue === undefined) {
        result[key as keyof T] = config.defaultValue ?? defaultFilters[key as keyof T];
        return;
      }

      // Parse based on type
      let parsedValue: any;
      switch (config.type) {
        case 'string':
          parsedValue = parsers.string(urlValue as string);
          break;
        case 'number':
          parsedValue = parsers.number(urlValue as string);
          break;
        case 'boolean':
          parsedValue = parsers.boolean(urlValue as string);
          break;
        case 'json':
          parsedValue = parsers.json(urlValue as string);
          break;
      }

      // Apply transform if provided
      if (config.transform) {
        parsedValue = config.transform(parsedValue);
      }

      result[key as keyof T] = parsedValue;
    });

    return result as T;
  }, [searchParams, schema, defaultFilters]);

  return filters;
}