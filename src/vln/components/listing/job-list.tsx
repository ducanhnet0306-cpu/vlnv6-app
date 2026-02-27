import React, { useCallback, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { View } from '@/components/ui/themed';
import { useRouter } from 'expo-router';
import { GetJobsParams } from '@/services/job-service';
import { useGetJobFilterConfig, useGetJobFilters } from '@/hooks/services/use-filter-service';
import { useJobStore } from '@/store/use-job-store';
import { useFilterStore } from '@/store/use-filter-store';
import { CardProductType, JobItem, JobListApiResponse } from '@/types/job-dto';
import CardProduct from './card-product';
import InfinityScrollList from '@/components/ui/infinity-scroll-list';
import { jobService } from '@/services/job-service';
import { PAGINATION, DEFAULT_CATEGORY_ID, DEFAULT_SUBCATEGORY_ID } from '@/constants/api';
import { buildJobTypeNameMap, mapJobItemToCardProduct } from '@/lib/utils/job-list';
import { useShallow } from 'zustand/react/shallow';
import { SortDropdown } from './sort-dropdown';
import ActionBar from '@/components/ui/action-bar';

const JOB_SORT_MAP: Record<string, number> = {
  '1': 3000,
  '4': 3001,
  '5': 3002,
};

interface JobListItemProps {
  item: JobItem;
  index: number;
  jobTypeNameById: Map<number, string>;
  onPress: (job: CardProductType, index: number) => void;
}

// Render 1 item trong danh sach viec lam.
const JobListItem = React.memo(function JobListItem({
  item,
  index,
  jobTypeNameById,
  onPress,
}: JobListItemProps) {
  const jobCard = useMemo(
    () => mapJobItemToCardProduct(item, jobTypeNameById),
    [item, jobTypeNameById]
  );

  const handlePress = useCallback(() => {
    onPress(jobCard, index);
  }, [jobCard, index, onPress]);

  return <CardProduct jobCard={jobCard} onCardPress={handlePress} />;
});

// Danh sach viec lam chinh voi filter + sort + pagination.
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

  const jobTypeNameById = useMemo(() => buildJobTypeNameMap(filtersData), [filtersData]);

  // Tạo queryFn duy nhất, chọn đúng API theo sortBy
  const queryFn = useCallback(
    async ({ pageParam = 0 }: { pageParam: number }) => {
      const job_sort = JOB_SORT_MAP[sortBy];
      const apiParams: GetJobsParams = {
        ...listingPagingDefaults,
        ...(hasFilterParams ? filterParams : {}),
        offset: pageParam,
        ...(job_sort !== undefined ? { job_sort } : {}),
      };

      const resp = await jobService.getJobs<JobListApiResponse>(apiParams);
      if (!resp) return { items: [], hasMore: false, nextPage: undefined, total: 0 };
      return {
        items: resp.items || [],
        hasMore: !!resp.has_next,
        nextPage: resp.has_next ? pageParam + listingPagingDefaults.limit : undefined,
        total: resp.total,
      };
    },
    [sortBy, filterParams, hasFilterParams, listingPagingDefaults]
  );

  // queryKey sẽ gồm sortBy và filterParams để đảm bảo refetch đúng
  const queryKey = useMemo(
    () => ['jobs', sortBy, filterParams, hasFilterParams],
    [sortBy, filterParams, hasFilterParams]);

  // Dieu huong sang man chi tiet voi danh sach hien tai.
  const navigateToJobDetail = useCallback((job: CardProductType, index: number) => {
    const paths = job.url.split('/');

    router.push({
      pathname: '/jobs/[jobtype]/[detail]',
      params: { jobtype: paths[1], detail: paths[2], id: job.id, offset: job.uniqueIndex ?? index }
    });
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

  return (
    <View className="flex-1 bg-white">
      <View style={styles.sortRow}>
        <SortDropdown value={sortBy} onChange={setSortBy} />
      </View>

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
    height: 16,
  },
  sortRow: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexDirection: 'row',
    backgroundColor: '#ffffff'
  }
});
