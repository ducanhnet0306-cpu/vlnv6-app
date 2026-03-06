import InfinityScrollList from '@/components/ui/infinity-scroll-list';
import { View } from '@/components/ui/themed';
import { DEFAULT_CATEGORY_ID, DEFAULT_SUBCATEGORY_ID, PAGINATION } from '@/constants/api';
import { useGetJobFilterConfig, useGetJobFilters } from '@/hooks/services/use-filter-service';
import { JobCategoryGrid } from './job-category-grid';
import { buildJobTypeNameMap } from '@/lib/utils/job-list';
import { GetJobsParams, jobService } from '@/services/job-service';
import { useFilterStore } from '@/store/use-filter-store';
import { useJobStore } from '@/store/use-job-store';
import { JobItem, JobListApiResponse } from '@/types/job-dto';
import { useRouter } from 'expo-router';
import React, { useCallback, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { toast } from '../ui/toast';
import CardProduct from './card-product';
import { SortDropdown } from './sort-dropdown';

interface JobListItemProps {
  item: JobItem;
  index: number;
  jobTypeNameById: Map<number, string>;
  onPress: (job: JobItem, index: number) => void;
}

// Render 1 item trong danh sach viec lam.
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

export type ListingMode = 'search' | 'best' | 'suitable';

// Danh sach viec lam chinh voi filter + sort + pagination.
export default function JobList({
  params: baseParams,
  listHeader,
  showCategoryGrid = true,
}: {
  params: GetJobsParams;
  listHeader?: React.ReactNode;
  showCategoryGrid?: boolean;
}) {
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

  const { data: filterConfigData } = useGetJobFilterConfig();
  const { data: filtersData } = useGetJobFilters();

  // Tao query params theo filter hien tai.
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

  // Tham so phan trang mac dinh cho listing thong thuong.
  const listingPagingDefaults = useMemo(() => ({
    category_id: DEFAULT_CATEGORY_ID,
    subcategory_id: DEFAULT_SUBCATEGORY_ID,
    limit: PAGINATION.LISTING_FEED_LIMIT,
  }), []);

  const { setJobs } = useJobStore(useShallow((state) => ({
    setJobs: state.setJobs,
  })));

  // Danh sách nghề nghiệp để hiển thị trên card, map từ job_type_id sang tên hiển thị.
  const jobTypeNameById = useMemo(() => buildJobTypeNameMap(filtersData), [filtersData]);

  // Xử lý khi người dùng nhấn vào ngành nghề trong lưới category.
  const handleCategoryPress = useCallback((item: any) => {
    const { setSelectedIndustry, setAppliedFilters } = useFilterStore.getState();
    setSelectedIndustry(item.name);
    setAppliedFilters({
      ...useFilterStore.getState().appliedFilters,
      industry: item.name,
    });
  }, []);

  // Chỉ hiển thị lưới ngành nghề khi chưa chọn ngành.
  const categoryGrid = useMemo(() => !appliedFilters?.industry ? (
    <JobCategoryGrid
      items={filtersData?.links ?? []}
      spriteSource={require('@/assets/images/jobs-listing.png')}
      iconSpriteSize={80}
      iconDisplaySize={75}
      spriteSheetWidth={420}
      spriteSheetHeight={420}
      onPress={handleCategoryPress}
    />
  ) : null, [appliedFilters?.industry, filtersData?.links, handleCategoryPress]);

  // Tạo queryFn duy nhất, chọn đúng API theo sortBy
  const queryFn = useCallback(
    async ({ pageParam = 0 }: { pageParam: number }) => {
      const apiParams: GetJobsParams = {
        ...listingPagingDefaults,
        ...(hasFilterParams ? filterParams : {}),
        offset: pageParam,
        ...(sortBy !== undefined ? { job_sort: sortBy } : {}),
      };

      const resp = await jobService.getJobs<JobListApiResponse>(apiParams);
      if (!resp) return { items: [], hasMore: false, nextPage: undefined, total: 0 };
      // nextPage = offset tuyệt đối cho trang kế (vd: 0 → 30 → 60 → 90...)
      const nextOffset = pageParam + (resp.items?.length ?? listingPagingDefaults.limit);
      return {
        items: resp.items || [],
        hasMore: !!resp.has_next,
        nextPage: resp.has_next ? nextOffset : undefined,
        total: resp.total,
      };
    },
    [sortBy, filterParams, hasFilterParams, listingPagingDefaults]
  );

  // QueryKey sẽ gồm sortBy và filterParams để đảm bảo refetch đúng.
  const queryKey = useMemo(
    () => ['jobs', sortBy, filterParams, hasFilterParams],
    [sortBy, filterParams, hasFilterParams]);

  // Dieu huong sang man chi tiet voi danh sach hien tai.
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

  const ListHeader = useCallback(() => (
    <>
      {/* listHeader từ index truyền vào (mode best/suitable) — negative margin để full-bleed */}
      {listHeader ? (
        <View style={styles.resetPaddingOfFlatList}>{listHeader}</View>
      ) : (showCategoryGrid && categoryGrid) ? (
        <View>
          {categoryGrid}
          <View style={styles.separator} />
        </View>
      ) : null}

      <View style={styles.sortRow}>
        <SortDropdown value={sortBy} onChange={setSortBy} />
      </View>
    </>
  ), [listHeader, showCategoryGrid, categoryGrid, sortBy, setSortBy]);

  return (
    <View className="flex-1 bg-white">
      <InfinityScrollList<JobItem>
        headerShown={false}
        contentContainerStyle={styles.container}
        ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
        filters={filterParams}
        queryKey={queryKey}
        queryFn={queryFn}
        renderItem={renderListItem}
        keyExtractor={(item: any, index: number) => `${item.id}-${index}`}
        onDataLoaded={handleDataLoaded}
        ListHeaderComponent={ListHeader}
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
  itemSeparator: {
    height: 8,
  },
  sortRow: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexDirection: 'row',
    backgroundColor: '#ffffff',
  },
  resetPaddingOfFlatList: {
    marginHorizontal: -16,
    marginTop: -16,
  },
  separator: {
    marginHorizontal: -16,
    height: 12,
    backgroundColor: '#f1f5f9',
  }
});
