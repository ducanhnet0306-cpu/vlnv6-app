import InfinityScrollList from '@/components/ui/infinity-scroll-list';
import { DEFAULT_CATEGORY_ID, DEFAULT_SUBCATEGORY_ID, PAGINATION } from '@/constants/api';
import { useGetJobFilterConfig, useGetJobFilters } from '@/hooks/services/use-filter-service';
import { useSuitableJobs } from '@/hooks/services/use-suitable-jobs';
import { JobCategoryGrid } from './job-category-grid';
import { buildJobTypeNameMap } from '@/lib/utils/job-list';
import { buildJobListParams } from '@/lib/utils/build-job-list-params';
import { GetJobsParams, jobService } from '@/services/job-service';
import { useFilterStore } from '@/store/use-filter-store';
import { useJobStore } from '@/store/use-job-store';
import { JobItem, JobListApiResponse } from '@/types/job-dto';
import { ListResponse } from '@/types/response-type';
import { useRouter } from 'expo-router';
import { InfiniteData, useQueryClient } from '@tanstack/react-query';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { toast } from '../ui/toast';
import CardProduct from './card-product';
import JobListHeader from './job-list-header';
import { FilterApiResponse, JobFilterResponse } from '@/types/job-filter-dto';
import SuitableJobList from './suitable-job-list';

interface JobListItemProps {
  item: JobItem;
  index: number;
  jobTypeNameById: Map<number, string>;
  onPress: (job: JobItem, index: number) => void;
}

// Hiển thị một mục trong danh sách việc làm.
const JobListItem = React.memo(function JobListItem({
  item,
  index,
  jobTypeNameById,
  onPress,
}: JobListItemProps) {

  const handlePress = useCallback(() => {
    onPress(item, index);
  }, [item, index, onPress]);

  return <CardProduct jobCard={item} onCardPress={handlePress} jobTypeNameById={jobTypeNameById} />;
});

// Styles cho component JobList và các phần liên quan.
const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
    paddingBottom: 20,
  },

  itemSeparator: {
    height: 8,
  },

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    gap: 20,
  },

  emptyTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#334155',
    textAlign: 'center',
    marginTop: 16,
  },

  emptySubtext: {
    fontSize: 12,
    color: '#94a3b8',
    textAlign: 'center',
    fontWeight: '400',
    marginTop: 6,
    lineHeight: 20,
  },

  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
});

export type ListingMode = 'search' | 'best' | 'suitable';

export const SUITABLE_PAGE_SIZE = 10;

// Set lookup — đồng bộ với useFilterTags trong use-job-listing.
const INDUSTRY_ALL_VALUES = new Set(['Tất cả', 'Tất cả ngành nghề']);

const ItemSeparator = () => <View style={styles.itemSeparator} />;

// staleTime 5 phút — tránh re-fetch mỗi lần vào lại trang,
// refetchOnMount: false — chỉ fetch lại khi queryKey thực sự thay đổi (filter/sort mới).
const JOB_LIST_QUERY_OPTIONS = {
  staleTime: 5 * 60 * 1000,
  refetchOnMount: false,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
} as const;

// Danh sách việc làm chính với filter + sort + pagination.
export default function JobList({
  params: baseParams,
  listHeader,
  showCategoryGrid = true,
  mode = 'search',
}: {
  params: GetJobsParams;
  listHeader?: React.ReactNode;
  showCategoryGrid?: boolean;
  mode?: ListingMode;
}) {
  const router = useRouter();
  const {
    sortBy,
    setSortBy,
    setSelectedIndustry,
    setAppliedFilters,
    appliedFilters,
  } = useFilterStore(useShallow((state) => ({
    sortBy: state.sortBy,
    setSortBy: state.setSortBy,
    setSelectedIndustry: state.setSelectedIndustry,
    setAppliedFilters: state.setAppliedFilters,
    appliedFilters: state.appliedFilters,
  })));

  const { data: filterConfigData } = useGetJobFilterConfig();
  const { data: filtersData } = useGetJobFilters();

  // Flag: filter config đã sẵn sàng — dùng làm cổng để job query chỉ bắt đầu sau khi filterParams ổn định.
  const filtersReady = filterConfigData !== undefined && filtersData !== undefined;

  // Tạo query params theo filter hiện tại.
  const { filterParams, hasFilterParams } = useMemo(() =>
    buildJobListParams(
      baseParams,
      filterConfigData as FilterApiResponse,
      filtersData as JobFilterResponse,
      {
        appliedFilters,
        salaryMinInput: appliedFilters?.salaryMinInput ?? '',
        salaryMaxInput: appliedFilters?.salaryMaxInput ?? '',
        gender: appliedFilters?.gender ?? null,
        location: appliedFilters?.location ?? null,
        searchKeyword: appliedFilters?.keyword ?? '',
      }
    ),
    [baseParams, filterConfigData, filtersData, appliedFilters]
  );

  // Key ổn định cho filterParams để tránh việc thay đổi reference của object gây refetch không cần thiết.
  const filterParamsKey = useMemo(() => JSON.stringify(filterParams ?? {}), [filterParams]);

  // Tham số phân trang mặc định cho listing thông thường.
  const listingPagingDefaults = useMemo(() => {
    if (mode === 'search') {
      return {
        category_id: DEFAULT_CATEGORY_ID,
        subcategory_id: DEFAULT_SUBCATEGORY_ID,
        limit: PAGINATION.LISTING_FEED_LIMIT,
      };
    } else if (mode === 'best') {
      return {
        is_best_homepage: true,
        is_best: true,
      };
    }
    else return {};
  }, [mode]);

  const { setJobs } = useJobStore(useShallow((state) => ({
    setJobs: state.setJobs,
  })));

  // Hook riêng cho mode 'suitable'.
  const {
    items: suitableItems,
    total: suitableTotal,
    isLoading: suitableLoading,
    currentPage,
    setCurrentPage,
    totalPages,
  } = useSuitableJobs({
    enabled: mode === 'suitable',
  });

  // Đồng bộ suitable items vào job store.
  useEffect(() => {
    if (mode === 'suitable' && suitableItems.length > 0) setJobs(suitableItems);
  }, [suitableItems, mode, setJobs]);

  // Danh sách nghề nghiệp để hiển thị trên card, map từ job_type_id sang tên hiển thị.
  const jobTypeNameById = useMemo(() => buildJobTypeNameMap(filtersData), [filtersData]);

  // Xử lý khi người dùng nhấn vào ngành nghề trong lưới category.
  const handleCategoryPress = useCallback((item: any) => {
    const isAll = INDUSTRY_ALL_VALUES.has(item.name);
    // "Tất cả ngành nghề" = không lọc ngành → xóa industry thay vì ghi vào.
    setSelectedIndustry(isAll ? null : item.name);
    const current = useFilterStore.getState().appliedFilters;
    if (isAll) {
      if (current) setAppliedFilters({ ...current, industry: null });
    } else {
      setAppliedFilters({
        ...(current ?? {}),
        industry: item.name,
        location: current?.location ?? null,
      });
    }
  }, [setSelectedIndustry, setAppliedFilters]);

  // Chỉ hiển thị lưới ngành nghề khi chưa chọn ngành (hoặc chọn "Tất cả").
  const categoryGrid = useMemo(() => {
    const hasIndustry = !!appliedFilters?.industry && !INDUSTRY_ALL_VALUES.has(appliedFilters.industry);
    return !hasIndustry ? (
      <JobCategoryGrid
        items={filtersData?.links ?? []}
        iconDisplaySize={60}
        onPress={handleCategoryPress}
      />
    ) : null;
  }, [appliedFilters?.industry, filtersData?.links, handleCategoryPress]);

  // QueryFn cho mode 'search' và 'best'.
  const [totalJobs, setTotalJobs] = useState(0);
  const queryClient = useQueryClient();

  const queryFn = useCallback(
    async ({ pageParam = 0 }: { pageParam: number }) => {
      const apiParams: GetJobsParams = {
        ...listingPagingDefaults,
        ...(hasFilterParams ? filterParams : {}),
        offset: pageParam,
        ...(sortBy !== undefined ? { job_sort: sortBy } : {}),
      };
      console.log('Fetching jobs with params:', apiParams, 'mode:', mode);
      const resp = mode === 'best'
        ? await jobService.getBestJobs<JobListApiResponse>(apiParams)
        : await jobService.getJobs<JobListApiResponse>(apiParams);
      if (!resp) return { items: [], hasMore: false, nextPage: undefined, total: 0 };

      // Chỉ cập nhật total từ trang đầu — các trang sau có cùng giá trị, không cần setState lại.
      if (pageParam === 0) {
        setTotalJobs(hasFilterParams && typeof resp.total === 'number' ? resp.total : 0);
      }

      // nextPage = offset tuyệt đối cho trang kế (ví dụ: 0 → 30 → 60 → 90...).
      const nextOffset = pageParam + (resp.items?.length ?? listingPagingDefaults.limit);
      return {
        items: resp.items || [],
        hasMore: !!resp.has_next,
        nextPage: resp.has_next ? nextOffset : undefined,
        total: resp.total,
      };
    },
    [sortBy, mode, filterParams, hasFilterParams, listingPagingDefaults]
  );

  // QueryKey sẽ gồm sortBy và filterParams để đảm bảo refetch đúng lúc.
  const queryKey = useMemo(
    () => ['jobs', sortBy, mode, filterParamsKey, hasFilterParams],
    [sortBy, mode, filterParamsKey, hasFilterParams]);

  // Khi queryKey thay đổi (filter hoặc sort), đọc ngay từ cache của React Query.
  // Nếu cache hit (ví dụ user đổi sort về giá trị cũ) → lấy total từ cache, không cần chờ fetch.
  // Nếu cache miss → reset về 0, queryFn sẽ cập nhật khi fetch xong.
  const queryKeyStr = useMemo(() => JSON.stringify(queryKey), [queryKey]);
  useEffect(() => {
    const cached = queryClient.getQueryData<InfiniteData<ListResponse<JobItem>>>(queryKey);
    const cachedTotal = cached?.pages?.[0]?.total;
    if (hasFilterParams && typeof cachedTotal === 'number') {
      setTotalJobs(cachedTotal);
    } else {
      setTotalJobs(0);
    }
    // queryKeyStr là dạng string ổn định của queryKey, tránh tạo lại trong mọi render.
  }, [queryKeyStr]);

  // Điều hướng sang màn chi tiết với danh sách hiện tại.
  const navigateToJobDetail = useCallback((job: JobItem, index: number) => {
    const paths = job.url?.split('/') ?? []
    if (paths.length < 2) {
      toast.error('Không thể mở chi tiết tin đăng. Vui lòng thử lại sau.')
      return
    }
    const jobtype = job.job_types?.[0] ?? paths[1]
    const detail = job.id ?? paths[2]

    if (!jobtype || !detail) {
      toast.error('Không thể mở chi tiết tin đăng. Vui lòng thử lại sau.')
      return
    }

    router.push({
      pathname: '/jobs/[jobtype]/[detail]',
      params: { jobtype, detail, id: job.id, offset: job.uniqueIndex ?? index }
    })
  }, [router]);

  const renderListItem = useCallback(({ item, index }: { item: JobItem; index: number }) => (
    <JobListItem
      item={item}
      index={index}
      jobTypeNameById={jobTypeNameById}
      onPress={navigateToJobDetail}
    />
  ), [jobTypeNameById, navigateToJobDetail]);

  const handleDataLoaded = useCallback(
    (data: JobItem[]) => setJobs(data),
    [setJobs]
  );

  if (mode === 'suitable') {
    return (
      <SuitableJobList
        items={suitableItems}
        isLoading={suitableLoading}
        listHeader={listHeader}
        showCategoryGrid={showCategoryGrid}
        categoryGrid={categoryGrid}
        sortBy={sortBy}
        setSortBy={setSortBy}
        totalJobs={suitableTotal ?? 0}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        renderItem={renderListItem}
      />
    );
  }

  return (
    <View className="flex-1 bg-white">
      <InfinityScrollList<JobItem>
        headerShown={false}
        contentContainerStyle={styles.container}
        ItemSeparatorComponent={ItemSeparator}
        filters={filterParams}
        queryKey={queryKey}
        queryFn={queryFn}
        queryOptions={{ ...JOB_LIST_QUERY_OPTIONS, enabled: filtersReady }}
        renderItem={renderListItem}
        keyExtractor={(item: any, index: number) => `${item.id}-${index}`}
        onDataLoaded={handleDataLoaded}
        onEndReachedThreshold={0.4}
        ListHeaderComponent={
          <JobListHeader
            listHeader={listHeader}
            showCategoryGrid={showCategoryGrid}
            categoryGrid={categoryGrid}
            mode={mode}
            totalJobs={totalJobs}
            hasFilterParams={hasFilterParams}
            sortBy={sortBy}
            setSortBy={setSortBy}
          />
        }
      />
    </View>
  );
}

