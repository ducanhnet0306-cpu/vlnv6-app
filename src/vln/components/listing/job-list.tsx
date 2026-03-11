import InfinityScrollList from '@/components/ui/infinity-scroll-list';
import { DEFAULT_CATEGORY_ID, DEFAULT_SUBCATEGORY_ID, PAGINATION } from '@/constants/api';
import { useGetJobFilterConfig, useGetJobFilters } from '@/hooks/services/use-filter-service';
import { useSuitableJobs } from '@/hooks/services/use-suitable-jobs';
import { useGetBestJobs } from '@/hooks/services/use-job-service';
import { JobCategoryGrid } from './job-category-grid';
import { buildJobTypeNameMap } from '@/lib/utils/job-list';
import { GetJobsParams, jobService } from '@/services/job-service';
import { useFilterStore } from '@/store/use-filter-store';
import { useJobStore } from '@/store/use-job-store';
import { JobItem, JobListApiResponse } from '@/types/job-dto';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View, Image } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { toast } from '../ui/toast';
import CardProduct from './card-product';
import ProfileCard from './profile-card';
import JobListHeader from './job-list-header';
import Paginator from '../ui/paginator';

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

export type ListingMode = 'search' | 'best' | 'suitable';

export const SUITABLE_PAGE_SIZE = 10;

// Danh sach viec lam chinh voi filter + sort + pagination.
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
    buildJobListParams,
    setSelectedIndustry,
    setAppliedFilters,
    appliedFilters,
    salaryMinInput,
    salaryMaxInput,
    location,
  } = useFilterStore(useShallow((state) => ({
    sortBy: state.sortBy,
    setSortBy: state.setSortBy,
    buildJobListParams: state.buildJobListParams,
    setSelectedIndustry: state.setSelectedIndustry,
    setAppliedFilters: state.setAppliedFilters,
    appliedFilters: state.appliedFilters,
    salaryMinInput: state.salaryMinInput,
    salaryMaxInput: state.salaryMaxInput,
    location: state.location,
  })));

  const { data: filterConfigData } = useGetJobFilterConfig();
  const { data: filtersData } = useGetJobFilters();

  // Tạo query params theo filter hiện tại.
  const { filterParams, hasFilterParams } = useMemo(() => buildJobListParams(baseParams, filterConfigData, filtersData,
    { appliedFilters, salaryMinInput, salaryMaxInput, location }),
    [baseParams, filterConfigData, filtersData, appliedFilters, salaryMinInput, salaryMaxInput, location]
  );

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
    } else if (mode === 'suitable') {
      return {
        category_id: DEFAULT_CATEGORY_ID,
        subcategory_id: DEFAULT_SUBCATEGORY_ID,
        is_listing: true,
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
    filterParams,
    hasFilterParams,
    listingPagingDefaults,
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

  // QueryFn cho mode 'search' và 'best'.
  const queryFn = useCallback(
    async ({ pageParam = 0 }: { pageParam: number }) => {
      const apiParams: GetJobsParams = {
        ...listingPagingDefaults,
        ...(hasFilterParams ? filterParams : {}),
        offset: pageParam,
        ...(sortBy !== undefined ? { job_sort: sortBy } : {}),
      };
      const resp = mode === 'best'
        ? await jobService.getBestJobs<JobListApiResponse>(apiParams)
        : await jobService.getJobs<JobListApiResponse>(apiParams);
      if (!resp) return { items: [], hasMore: false, nextPage: undefined, total: 0 };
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

  // QueryKey sẽ gồm sortBy và filterParams để đảm bảo refetch đúng.
  const queryKey = useMemo(
    () => ['jobs', sortBy, mode, filterParams, hasFilterParams],
    [sortBy, mode, filterParams, hasFilterParams]);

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

    // Debug: in ra url và id để kiểm tra khi người dùng báo lỗi
    // Nếu cần, bỏ hoặc chuyển sang logger riêng trước khi release
    // eslint-disable-next-line no-console
    console.log('navigateToJobDetail:', { url: job.url, id: job.id, jobtype, detail })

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
      <View className="flex-1 bg-white">
        <FlatList<JobItem>
          data={suitableItems}
          renderItem={renderListItem}
          keyExtractor={(item: any, index: number) => `suitable-${item.id}-${index}`}
          contentContainerStyle={styles.container}
          ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
          ListHeaderComponent={
            <JobListHeader
              listHeader={listHeader}
              showCategoryGrid={showCategoryGrid}
              categoryGrid={categoryGrid}
              mode={mode}
              suitableTotal={suitableTotal ?? 0}
              sortBy={sortBy}
              setSortBy={setSortBy}
            />
          }
          ListFooterComponent={() => (
            <View style={{ marginHorizontal: -16, paddingBottom: 16 }}>
              {suitableItems.length > 0 ? (
                <Paginator
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              ) : null}
              {/* Phần này do chưa có tính năng đăng nhập nên sẽ dùng dữ liệu mẫu. Khi có đăng nhập sẽ fetch thông tin ứng viên thật để hiển thị. */}
              <ProfileCard
                name="Nguyễn Văn Nam"
                fields={[
                  { label: 'Giới tính', value: 'Nam', span: 'half' },
                  { label: 'Độ tuổi', value: 25, span: 'half' },
                  { label: 'Trình độ học vấn', value: 'Đại học' },
                  { label: 'Ngành nghề ứng tuyển', value: 'Bán hàng tại quầy' },
                  { label: 'Kinh nghiệm làm việc', value: 'Trên 5 năm' },
                ]}
              />
            </View>
          )}
          ListEmptyComponent={
            suitableLoading ? null : (
              <View style={styles.emptyContainer}>
                <Image
                  source={require('@/assets/images/empty-listing.png')}
                  style={{ width: 173, height: 160 }}
                  resizeMode="contain"
                />
                <View>
                  <Text style={styles.emptySubtext}>Rất tiếc, không có công việc nào</Text>
                  <Text style={styles.emptySubtext}>Bạn có thể điều chỉnh lại bộ lọc để tìm thêm các công việc khác</Text>
                </View>
              </View>
            )
          }
          showsVerticalScrollIndicator={false}
        />
        {suitableLoading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#1e90ff" />
          </View>
        )}
      </View>
    );
  }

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
        onEndReachedThreshold={0.4}
        ListHeaderComponent={
          <JobListHeader
            listHeader={listHeader}
            showCategoryGrid={showCategoryGrid}
            categoryGrid={categoryGrid}
            mode={mode}
            suitableTotal={suitableTotal}
            sortBy={sortBy}
            setSortBy={setSortBy}
          />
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
