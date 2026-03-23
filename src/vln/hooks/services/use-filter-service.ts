import { useQuery } from '@tanstack/react-query';
import { filterService } from '@/services/filter-service';
import { filterService as jobFilterService } from '@/services/filter-service';
import { QuickLinkDto, FilterValuesResponse } from '@/types/filter-dto';
import { FilterApiResponse, JobFilterResponse } from '@/types/job-filter-dto';
import { CityDto } from '@/types/location-dto';

export const useGetFilterValues = (params?: { category_id?: number; subcategory_id?: number }) => {
  return useQuery<FilterValuesResponse | null, Error, QuickLinkDto[]>({
    queryKey: ['filter-values', params],
    queryFn: () => filterService.getFilterValues<FilterValuesResponse | null>(params),
    select: (data: any) => {
      if (Array.isArray(data)) return data;
      if (data?.links && Array.isArray(data.links)) return data.links;
      if (data?.data?.links && Array.isArray(data.data.links)) return data.data.links;
      if (data?.data?.data?.links && Array.isArray(data.data.data.links)) return data.data.data.links;
      return [];
    },
    staleTime: 24 * 60 * 60 * 1000,
    gcTime: 7 * 24 * 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  });
};

export const useGetCitiesConfig = () => {
  return useQuery<CityDto[], Error>({
    queryKey: ['cities-config'],
    queryFn: async () => {
      const normalizeList = (input: any): any[] => {
        if (Array.isArray(input)) return input;
        if (input && typeof input === 'object') return Object.values(input);
        return [];
      };
      const getParent = (item: any): number | undefined => {
        const raw = item?.parent ?? item?.parent_id ?? item?.parentId ?? item?.parent_code ?? item?.parentCode;
        if (raw === null || raw === undefined || raw === '') return undefined;
        const num = Number(raw);
        return Number.isNaN(num) ? undefined : num;
      };
      const mapToCities = (list: any[]): CityDto[] => {
        return normalizeList(list)
          .filter((item) => item)
          .map((item) => ({
            id: Number(item.id ?? item.value ?? item.code ?? 0),
            name: item.name ?? item.label ?? item.title ?? '',
            slug: item.slug,
            type: item.type,
            parent: getParent(item),
          }))
          .filter((item) => (item.id || item.name));
      };

      const extractFromFilterConfig = (config: any): CityDto[] => {
        if (config?.locations && Array.isArray(config.locations)) return mapToCities(config.locations);
        if (config?.data?.locations && Array.isArray(config.data.locations)) return mapToCities(config.data.locations);
        if (config?.data?.data?.locations && Array.isArray(config.data.data.locations)) return mapToCities(config.data.data.locations);
        if (config?.provinces && Array.isArray(config.provinces)) return mapToCities(config.provinces);
        if (config?.data?.provinces && Array.isArray(config.data.provinces)) return mapToCities(config.data.provinces);
        if (config?.filters && Array.isArray(config.filters)) {
          const locationFilter = config.filters.find((f: any) =>
            String(f?.name || '').toLowerCase().includes('location')
          );
          if (locationFilter?.values && Array.isArray(locationFilter.values)) return mapToCities(locationFilter.values);
        }
        if (config?.data?.filters && Array.isArray(config.data.filters)) {
          const locationFilter = config.data.filters.find((f: any) =>
            String(f?.name || '').toLowerCase().includes('location')
          );
          if (locationFilter?.values && Array.isArray(locationFilter.values)) return mapToCities(locationFilter.values);
        }
        return [];
      };

      const extractFromCitiesConfig = (data: any): CityDto[] => {
        if (data) {
          const list = mapToCities(data);
          if (list.length) return list;
        }
        if (data?.cities) {
          const list = mapToCities(data.cities);
          if (list.length) return list;
        }
        if (data?.data?.cities) {
          const list = mapToCities(data.data.cities);
          if (list.length) return list;
        }
        if (data?.items) {
          const list = mapToCities(data.items);
          if (list.length) return list;
        }
        if (data?.data?.items) {
          const list = mapToCities(data.data.items);
          if (list.length) return list;
        }
        if (data?.list) {
          const list = mapToCities(data.list);
          if (list.length) return list;
        }
        if (data?.data?.list) {
          const list = mapToCities(data.data.list);
          if (list.length) return list;
        }
        if (data?.locations) {
          const list = mapToCities(data.locations);
          if (list.length) return list;
        }
        if (data?.data?.locations) {
          const list = mapToCities(data.data.locations);
          if (list.length) return list;
        }
        return [];
      };

      const [config, data] = await Promise.all([
        filterService.getFilterConfig<any>(),
        filterService.getCitiesConfig<any>(),
      ]);
      const configList = extractFromFilterConfig(config);
      const cityList = extractFromCitiesConfig(data);
      const merged = [...configList, ...cityList].filter((item) => item && item.id);
      if (!merged.length) return [];
      const map = new Map<number, CityDto>();
      for (const item of merged) {
        const existing = map.get(item.id);
        if (!existing) {
          map.set(item.id, item);
          continue;
        }
        map.set(item.id, {
          ...existing,
          ...item,
          id: item.id,
          name: item.name || existing.name,
          parent: item.parent ?? existing.parent,
        });
      }
      return Array.from(map.values());
    },
  });
};

// Lấy danh sách fillter bao gồm ngành nghề, link nghành nghề với vị trí icon trong sprite
export const useGetJobFilters = () => {
  return useQuery({
    queryKey: ['job-filters'],
    queryFn: () => jobFilterService.getJobFilter<JobFilterResponse>(),
    staleTime: 24 * 60 * 60 * 1000,
    gcTime: 7 * 24 * 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });
};

// Lấy danh sách fillter bao gồm mức lương, kinh nghiệm, học vấn, loại hình công việc
export const useGetJobFilterConfig = () => {
  return useQuery({
    queryKey: ['job-filters-config'],
    queryFn: () => jobFilterService.getJobFilterConfig<FilterApiResponse>(),
    staleTime: 24 * 60 * 60 * 1000,
    gcTime: 7 * 24 * 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });
};
