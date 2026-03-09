import InfinityScrollList from '@/components/ui/infinity-scroll-list';
import { View } from '@/components/ui/themed';
import { DEFAULT_CATEGORY_ID, DEFAULT_SUBCATEGORY_ID, PAGINATION } from '@/constants/api';
import { useGetJobFilterConfig, useGetJobFilters } from '@/hooks/services/use-filter-service';
import { useSuitableJobs } from '@/hooks/services/use-suitable-jobs';
import { JobCategoryGrid } from './job-category-grid';
import { buildJobTypeNameMap } from '@/lib/utils/job-list';
import { GetJobsParams, jobService } from '@/services/job-service';
import { useFilterStore } from '@/store/use-filter-store';
import { useJobStore } from '@/store/use-job-store';
import { JobItem, JobListApiResponse } from '@/types/job-dto';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View as RNView } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { toast } from '../ui/toast';
import CardProduct from './card-product';
import { SortDropdown } from './sort-dropdown';
import { ProfileCard } from './profile-card';
import { Icon } from '../ui/icon';
import colors from '@/constants/colors';
import ProfileCard2 from './profile-card';
import ProfileCardNew from './profile-card-new';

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

  // Hook riêng cho mode suitable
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

  // Đồng bộ suitable items vào job store
  useEffect(() => {
    if (mode === 'suitable' && suitableItems.length > 0) setJobs(suitableItems);
  }, [suitableItems, mode, setJobs]);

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

  // queryFn cho mode search và best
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
      // nextPage = offset tuyệt đối cho trang kế (vd: 0 → 30 → 60 → 90...)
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
        <View style={{ marginHorizontal: -16, marginTop: -16 }}>{listHeader}</View>
      ) : (showCategoryGrid && categoryGrid) ? (
        <View>
          {categoryGrid}
          <View style={{ marginHorizontal: -16, height: 3, backgroundColor: '#f1f5f9' }} />
        </View>
      ) : null}

      {mode === 'suitable' ? (
        suitableTotal > 0 ? (
          <View className="pt-4 pb-2 px-1">
            <Text className="text-sm text-black">
              Đang có {suitableTotal} việc làm phù hợp dành cho bạn
            </Text>
          </View>
        ) : null
      ) : (
        <View className="flex-row items-center justify-end bg-white">
          <SortDropdown value={sortBy} onChange={setSortBy} />
        </View>
      )}
    </>
  ), [listHeader, showCategoryGrid, categoryGrid, sortBy, setSortBy, mode, suitableTotal]);

  // Paginator riêng cho mode suitable
  const SuitablePaginator = useCallback(() => {
    const canPrev = currentPage > 0;
    const canNext = currentPage < totalPages - 1;
    const activeColor = '#1e90ff';
    const disabledColor = '#BFBFBF';
    return (
      <RNView style={styles.paginatorRow}>
        <TouchableOpacity
          style={[styles.pageBtn, !canPrev && styles.pageBtnDisabled]}
          onPress={() => setCurrentPage(Math.max(0, currentPage - 1))}
          disabled={!canPrev}
        >
          <Icon name="ChevronLeft" size={20} color={canPrev ? activeColor : disabledColor} strokeWidth={2.5} />
        </TouchableOpacity>

        <Text style={styles.pageInfo}>{`${currentPage + 1}/${totalPages} trang`}</Text>

        <TouchableOpacity
          style={[styles.pageBtn, !canNext && styles.pageBtnDisabled]}
          onPress={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
          disabled={!canNext}
        >
          <Icon name="ChevronRight" size={20} color={canNext ? activeColor : disabledColor} strokeWidth={2.5} />
        </TouchableOpacity>
      </RNView>
    );
  }, [currentPage, totalPages, setCurrentPage]);

  if (mode === 'suitable') {
    const sampleFields = [
      { label: 'Giới tính', value: 'Nam', span: 'half' as const },
      { label: 'Độ tuổi', value: '25', span: 'half' as const },
      { label: 'Trình độ học vấn', value: 'Đại học', span: 'full' as const },
      { label: 'Ngành nghề ứng tuyển', value: 'Bán hàng tại quầy', span: 'full' as const },
      { label: 'Kinh nghiệm làm việc', value: 'Trên 5 năm', span: 'full' as const },
    ];
    return (
      <View className="flex-1 bg-white">
        <FlatList<JobItem>
          data={suitableItems}
          renderItem={renderListItem}
          keyExtractor={(item: any, index: number) => `suitable-${item.id}-${index}`}
          contentContainerStyle={styles.container}
          ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
          ListHeaderComponent={ListHeader}
          ListFooterComponent={() => (
            <RNView style={{ marginHorizontal: -16, paddingBottom: 16 }}>
              {suitableItems.length > 0 ? <SuitablePaginator /> : null}
              <ProfileCardNew
                name="Nguyễn Văn Nam"
                fields={[
                  { label: 'Giới tính', value: 'Nam',span: 'half' },
                  { label: 'Độ tuổi',   value: 25,span: 'half' },
                  { label: 'Trình độ học vấn', value: 'Đại học'           },
                  { label: 'Ngành nghề ứng tuyển', value: 'Bán hàng tại quầy' },
                  { label: 'Kinh nghiệm làm việc', value: 'Trên 5 năm'        },
                ]}
              />
            </RNView>
          )}
          ListEmptyComponent={
            suitableLoading ? null : (
              <RNView style={styles.emptyContainer}>
                <Text style={styles.emptyTitle}>Rất tiếc, không có công việc nào</Text>
                <Text style={styles.emptySubtext}>Bạn có thể điều chỉnh lại bộ lọc để tìm thêm các công việc khác</Text>
              </RNView>
            )
          }
          showsVerticalScrollIndicator={false}
        />
        {suitableLoading && (
          <RNView style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#1e90ff" />
          </RNView>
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
  },
  suitableCountRow: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  suitableCountText: {
    fontSize: 13,
    color: '#475569',
  },
  paginatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 12,
    marginBottom: 6,
  },
  pageBtn: {
    width: 24,
    height: 24,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#1e90ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageBtnDisabled: {
    borderColor: '#BFBFBF',
  },
  pageArrow: {
    fontSize: 16,
    color: '#1e90ff',
    fontWeight: '600',
  },
  pageArrowDisabled: {
    color: '#BFBFBF',
  },
  pageInfo: {
    fontSize: 18,
    color: '#595959',
    fontWeight: '400',
    minWidth: 80,
    textAlign: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 24,
  },
  emptyIcon: {
    fontSize: 40,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#334155',
    textAlign: 'center',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 13,
    color: '#94a3b8',
    textAlign: 'center',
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
