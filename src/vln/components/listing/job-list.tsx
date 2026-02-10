import React, { useCallback, useMemo } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, View } from '@/components/ui/themed';
import { useRouter } from 'expo-router';
import { GetJobsParams } from '@/services/job-service';
import {
  useInfiniteEnterpriseJobs,
  useInfiniteJobs,
  useInfiniteLatestJobs,
  useInfiniteTopAdsJobs
} from '@/hooks/services/use-job-service';
import { useGetJobFilterConfig, useGetJobFilters } from '@/hooks/services/use-filter-service';
import { useJobStore } from '@/store/use-job-store';
import { useFilterStore } from '@/store/use-filter-store';
import { useCommonStore } from '@/store/use-comon-store';
import { CardProductType, JobItem, JobListItemDto } from '@/types/job-dto';
import CardProduct from './card-product';
import { Icon } from '../ui/icon';
import { FILTER_ID_SORT } from '@/constants/filter';
import { LISTING_FEED_PARAMS, PAGINATION, SITE_ID, TOP_ADS_CATEGORY_ID, DEFAULT_CATEGORY_ID, DEFAULT_SUBCATEGORY_ID } from '@/constants/api';
import { buildJobTypeNameMap, mapJobItemToCardProduct } from '@/lib/utils/job-list';
import { useShallow } from 'zustand/react/shallow';

interface SortDropdownProps {
  value: string;
  onChange: (value: string) => void;
}

interface JobListItemProps {
  item: JobItem | JobListItemDto;
  index: number;
  jobTypeNameById: Map<number, string>;
  onPress: (job: CardProductType, index: number) => void;
}

const SortDropdown: React.FC<SortDropdownProps> = ({ value, onChange }) => {
  const { sortDropdownOpen, setSortDropdownOpen } = useCommonStore(useShallow((state) => ({
    sortDropdownOpen: state.sortDropdownOpen,
    setSortDropdownOpen: state.setSortDropdownOpen,
  })));
  const { data: filterConfigData } = useGetJobFilterConfig();

  const configRoot = (filterConfigData as any)?.filters
    ? (filterConfigData as any)
    : (filterConfigData as any)?.data?.filters
      ? (filterConfigData as any).data
      : null;

  const filterMap = configRoot?.filters && typeof configRoot.filters === 'object' ? configRoot.filters : {};
  const sortConfig = filterMap[FILTER_ID_SORT.toString()] || filterMap[FILTER_ID_SORT] || null;
  const sortItems = Array.isArray(sortConfig?.items) ? sortConfig.items : [];

  const options: { value: string; label: string }[] = sortItems.map((item: { id?: number; name?: string }) => ({
    value: item?.id !== undefined ? item.id.toString() : '',
    label: item?.name || ''
  })).filter((item: { value: string; label: string }) => item.value && item.label);

  const selectedLabel = options.find(opt => opt.value === value)?.label || options[0]?.label || 'Sắp xếp';
  const selectedLabelColor = '#084ab9';

  return (
    <View className="relative" style={styles.dropdownRoot}>
      <TouchableOpacity
        className="flex-row items-center gap-1 py-1"
        onPress={() => setSortDropdownOpen(!sortDropdownOpen)}
      >
        <Text className="text-[14px] text-[#212325]">
          Sắp xếp tin theo: <Text className="font-semibold" style={{ color: selectedLabelColor }}>{selectedLabel}</Text>
        </Text>
        <Icon name={sortDropdownOpen ? "ChevronUp" : "ChevronDown"} size={16} color="#212325" />
      </TouchableOpacity>

      {sortDropdownOpen && (
        <>
          <Pressable
            className="absolute inset-0 w-screen h-screen"
            style={{ top: -1000, left: -1000, width: 10000, height: 10000 }}
            onPress={() => setSortDropdownOpen(false)}
          />
          <View className="absolute top-full right-0 mt-1 bg-white rounded-lg border border-[#e3e3e5] shadow-lg z-50 min-w-[180px]">
            {options.map((option) => (
              <TouchableOpacity
                key={option.value}
                className={`px-4 py-3 ${option.value === value ? 'bg-[#f5f5f5]' : ''}`}
                onPress={() => {
                  onChange(option.value);
                  setSortDropdownOpen(false);
                }}
              >
                <Text className={`text-[14px] ${option.value === value ? 'text-[#212325] font-semibold' : 'text-[#212325]'
                  }`}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}
    </View>
  );
};

const JobListItem = React.memo(({ item, index, jobTypeNameById, onPress }: JobListItemProps) => {
  const jobCard = useMemo(() => mapJobItemToCardProduct(item, jobTypeNameById), [item, jobTypeNameById]);

  const handlePress = useCallback(() => {
    onPress(jobCard, index);
  }, [jobCard, index, onPress]);

  return (
    <CardProduct
      jobCard={jobCard}
      onCardPress={handlePress}
    />
  );
});

export default function JobList({ params: baseParams }: { params: GetJobsParams }) {
  const router = useRouter();
  const {
    sortBy,
    setSortBy,
    buildJobListParams,
    appliedFilters,
    salaryMinInput,
    salaryMaxInput,
    location,
  } = useFilterStore(useShallow((state) => ({
    sortBy: state.sortBy,
    setSortBy: state.setSortBy,
    buildJobListParams: state.buildJobListParams,
    appliedFilters: state.appliedFilters,
    salaryMinInput: state.salaryMinInput,
    salaryMaxInput: state.salaryMaxInput,
    location: state.location,
  })));

  const isDefault = sortBy === '0';
  const isLatest = sortBy === '1';
  const isEnterprise = sortBy === '4';
  const isTopAds = sortBy === '5';
  const isSalaryDesc = sortBy === '6';

  const { data: filterConfigData } = useGetJobFilterConfig();
  const { data: filtersData } = useGetJobFilters();
  const { filterParams, hasFilterParams } = buildJobListParams(
    baseParams,
    filterConfigData,
    filtersData,
    {
      appliedFilters,
      salaryMinInput,
      salaryMaxInput,
      location,
    }
  );

  const shouldUseFilteredListing = hasFilterParams && isDefault;

  const feedPagingDefaults = LISTING_FEED_PARAMS;

  const listingPagingDefaults = {
    limit: PAGINATION.LISTING_FEED_LIMIT,
    offset: PAGINATION.LISTING_FEED_OFFSET,
  };

  const listingQueryParams = {
    ...filterParams,
    ...listingPagingDefaults,
  };

  const defaultCategoryFilter = {
    category_id: DEFAULT_CATEGORY_ID,
    subcategory_id: DEFAULT_SUBCATEGORY_ID,
  };

  const latestParams = hasFilterParams
    ? { ...filterParams, ...feedPagingDefaults }
    : { ...defaultCategoryFilter, ...feedPagingDefaults };

  const enterpriseParams = hasFilterParams
    ? { ...filterParams, ...feedPagingDefaults }
    : { ...defaultCategoryFilter, ...feedPagingDefaults };

  const defaultJobsQuery = useInfiniteJobs(listingQueryParams, isDefault || shouldUseFilteredListing);
  const latestJobsQuery = useInfiniteLatestJobs(latestParams, isLatest);
  const enterpriseJobsQuery = useInfiniteEnterpriseJobs(enterpriseParams, isEnterprise);
  const topAdsJobsQuery = useInfiniteTopAdsJobs(
    { site_id: SITE_ID, category_id: TOP_ADS_CATEGORY_ID, page_type: 'home', ...feedPagingDefaults },
    isTopAds
  );
  const { setJobs } = useJobStore(useShallow((state) => ({
    setJobs: state.setJobs,
  })));

  const jobTypeNameById = useMemo(() => buildJobTypeNameMap(filtersData), [filtersData]);

  const activeJobsQuery = isLatest
    ? latestJobsQuery
    : isEnterprise
      ? enterpriseJobsQuery
      : isTopAds
        ? topAdsJobsQuery
        : defaultJobsQuery;

  const activeJobs = useMemo(() => {
    const pages = (activeJobsQuery.data?.pages ?? []) as Array<{ items?: Array<JobItem | JobListItemDto> } | null>;
    return pages.flatMap((page) => page?.items || []);
  }, [activeJobsQuery.data]);

  const isJobsLoading = activeJobsQuery.isLoading || (activeJobsQuery.isFetching && activeJobs.length === 0);

  const filteredJobs = activeJobs.filter((item) => {
    if (filterParams.city_id && 'city_id' in item && item.city_id !== filterParams.city_id) return false;
    if (filterParams.district_id && 'district_id' in item && item.district_id !== filterParams.district_id) return false;
    if (filterParams.job_type && 'job_types' in item && !item.job_types?.includes(filterParams.job_type)) return false;
    if (filterParams.contract_type && 'contract_type' in item && (item as any).contract_type !== filterParams.contract_type) return false;
    if (filterParams.education && 'education' in item && (item as any).education?.toString() !== filterParams.education) return false;
    if (filterParams.experience && 'experience' in item && (item as any).experience?.toString() !== filterParams.experience) return false;
    if ((filterParams.salary_from || filterParams.salary_to) && 'price' in item) {
      const price = item.price || 0;
      if (filterParams.salary_from && price < filterParams.salary_from) return false;
      if (filterParams.salary_to && price > filterParams.salary_to) return false;
    }
    return true;
  });

  const sortedJobs = useMemo(() => {
    if (!isSalaryDesc) return filteredJobs;
    return [...filteredJobs].sort((a, b) => {
      const aPrice = 'price' in a ? a.price || 0 : 0;
      const bPrice = 'price' in b ? b.price || 0 : 0;
      return bPrice - aPrice;
    });
  }, [filteredJobs, isSalaryDesc]);

  const navigateToJobDetail = useCallback((job: CardProductType, index: number) => {
    setJobs(sortedJobs);
    const paths = job.url.split('/');
    router.push({
      pathname: '/jobs/[jobtype]/[detail]',
      params: { jobtype: paths[1], detail: paths[2], id: job.id, offset: index }
    });
  }, [router, setJobs, sortedJobs]);

  const handleEndReached = useCallback(() => {
    if (activeJobsQuery.hasNextPage && !activeJobsQuery.isFetchingNextPage) {
      activeJobsQuery.fetchNextPage();
    }
  }, [activeJobsQuery]);

  const renderItem = useCallback(({ item, index }: { item: JobItem | JobListItemDto; index: number }) => (
    <JobListItem
      item={item}
      index={index}
      jobTypeNameById={jobTypeNameById}
      onPress={navigateToJobDetail}
    />
  ), [jobTypeNameById, navigateToJobDetail]);

  if (isJobsLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#084ab9" />
        <Text className="mt-3 text-[14px] text-[#64646d]">Đang tải dữ liệu...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">

      {/* Job Cards List */}
      <FlatList
        data={sortedJobs}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        renderItem={renderItem}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.4}
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={5}
        updateCellsBatchingPeriod={16}
        removeClippedSubviews
        contentContainerStyle={styles.container}
        ListHeaderComponentStyle={styles.header}
        ListHeaderComponent={
          <View className=" bg-white flex-row items-center justify-end">
            <SortDropdown value={sortBy} onChange={setSortBy} />
          </View>
        }
        ListEmptyComponent={
          hasFilterParams ? (
            <View className="py-12 items-center">
              <View className="w-full rounded-[16px] border border-[#e3e3e5] bg-[#f9fafb] p-[16px] items-center">
                <View className="w-[56px] h-[56px] rounded-full bg-white border border-[#e3e3e5] items-center justify-center">
                  <Icon name="Search" size={24} color="#084ab9" />
                </View>
                <Text className="mt-[12px] text-[16px] font-bold text-[#212325]">Không có kết quả phù hợp</Text>
                <Text className="mt-[4px] text-[13px] text-[#64646d] text-center">
                  Vui lòng thay đổi bộ lọc hoặc mở rộng tiêu chí tìm kiếm.
                </Text>
              </View>
            </View>
          ) : null
        }
        ListFooterComponent={
          activeJobsQuery.isFetchingNextPage ? (
            <View className="py-4 items-center">
              <ActivityIndicator size="small" color="#084ab9" />
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
    paddingBottom: 20,
  },
  header: {
    zIndex: 50,
    elevation: 50,
  },
  dropdownRoot: {
    zIndex: 60,
    elevation: 60,
  },
});
