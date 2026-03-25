import React, { memo, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  ActivityIndicator,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import colors from '@/constants/colors';
import { HOME_SORT_PARAMS } from '@/constants/home';
import { Icon } from '@/components/ui/icon';
import { View, Text } from '@/components/ui/themed';
import { PaginationDots, usePaginationController } from '@/components/ui/pagination-dots';
import { createDynamicWidth } from '@/constants/styles';
import { useFilterStore } from '@/store/use-filter-store';
import { useJobStore } from '@/store/use-job-store';
import { JobListItemDto } from '@/types/job-dto';

const CARD_PER_PAGE = 3;
const INITIAL_LIMIT = 20;
const NEXT_LIMIT = 20;
const PREFETCH_TRIGGER_RATIO = 0.4;
const MAX_VISIBLE_DOTS = 3;
const SCREEN_PADDING_HORIZONTAL = 32;
const HOME_SORT_BY_PARAM: Record<string, string> = HOME_SORT_PARAMS;

export type JobsPageParam = {
  offset: number;
  limit: number;
};

export type JobsPage = {
  items: JobListItemDto[];
  total?: number;
};

export type JobCardComponentProps = {
  job: JobListItemDto;
  onPress: (job: JobListItemDto) => void;
  jobTypeLabel: string;
};

export interface JobsHorizontalSectionProps {
  sectionId: string;
  title: string;
  viewAllParams: {
    jobtype: string;
    sort?: string;
    isCompany?: string;
    mode?: string;
  };
  queryKey: readonly unknown[];
  refreshKey?: number;
  jobTypeNameById: Map<number, string>;
  onJobPress: (job: JobListItemDto) => void;
  getJobTypeLabel: (job: JobListItemDto, map: Map<number, string>) => string;
  CardComponent: React.ComponentType<JobCardComponentProps>;
  fetchPage: (pageParam: JobsPageParam) => Promise<JobsPage>;
}

export interface HomeJobsSectionProps {
  jobTypeNameById: Map<number, string>;
  onJobPress: (job: JobListItemDto) => void;
  refreshKey?: number;
}

interface CreateHomeJobsSectionOptions {
  displayName: string;
  sectionId: string;
  title: string;
  viewAllParams: {
    jobtype: string;
    sort?: string;
    isCompany?: string;
    mode?: string;
  };
  queryKey: readonly unknown[];
  getJobTypeLabel: (job: JobListItemDto, map: Map<number, string>) => string;
  CardComponent: React.ComponentType<JobCardComponentProps>;
  fetchPage: (pageParam: JobsPageParam) => Promise<JobsPage>;
}

const buildPages = (items: JobListItemDto[]) => {
  const pages: JobListItemDto[][] = [];
  for (let index = 0; index < items.length; index += CARD_PER_PAGE) {
    pages.push(items.slice(index, index + CARD_PER_PAGE));
  }
  return pages;
};

export const createHomeJobsSection = ({
  displayName,
  sectionId,
  title,
  viewAllParams,
  queryKey,
  getJobTypeLabel,
  CardComponent,
  fetchPage,
}: CreateHomeJobsSectionOptions) => {
  const HomeJobsSection = memo(({
    jobTypeNameById,
    onJobPress,
    refreshKey,
  }: HomeJobsSectionProps) => (
    <JobsHorizontalSection
      sectionId={sectionId}
      title={title}
      viewAllParams={viewAllParams}
      queryKey={queryKey}
      refreshKey={refreshKey}
      jobTypeNameById={jobTypeNameById}
      onJobPress={onJobPress}
      getJobTypeLabel={getJobTypeLabel}
      CardComponent={CardComponent}
      fetchPage={fetchPage}
    />
  ));

  HomeJobsSection.displayName = displayName;

  return HomeJobsSection;
};

export const JobsHorizontalSection: React.FC<JobsHorizontalSectionProps> = memo(({
  sectionId,
  title,
  viewAllParams,
  queryKey,
  refreshKey,
  jobTypeNameById,
  onJobPress,
  getJobTypeLabel,
  CardComponent,
  fetchPage,
}) => {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const pageWidth = Math.max(0, width - SCREEN_PADDING_HORIZONTAL);
  const pageWidthStyle = useMemo(() => createDynamicWidth(pageWidth), [pageWidth]);
  const prefetchMarkerRef = useRef<string>('');
  const setJobs = useJobStore((state) => state.setJobs);
  const flatListRef = useRef<FlatList>(null);

  const queryFn = useCallback(
    async ({ pageParam }: { pageParam: JobsPageParam }) => fetchPage(pageParam),
    [fetchPage],
  );

  const {
    data,
    isLoading,
    isError,
    isFetchingNextPage,
    hasNextPage,
    error,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey,
    initialPageParam: { offset: 0, limit: INITIAL_LIMIT } as JobsPageParam,
    queryFn,
    getNextPageParam: (lastPage, allPages) => {
      const loadedCount = allPages.reduce((sum, page) => sum + page.items.length, 0);
      const total = typeof lastPage.total === 'number' ? lastPage.total : undefined;

      if (typeof total === 'number') {
        return loadedCount < total
          ? { offset: loadedCount, limit: NEXT_LIMIT }
          : undefined;
      }

      return lastPage.items.length >= NEXT_LIMIT
        ? { offset: loadedCount, limit: NEXT_LIMIT }
        : undefined;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  });

  const jobs = useMemo(() => {
    const merged = data?.pages.flatMap((page) => page.items) ?? [];
    const deduped = new Map<number, JobListItemDto>();

    merged.forEach((job) => {
      if (!deduped.has(job.id)) {
        deduped.set(job.id, job);
      }
    });

    return Array.from(deduped.values());
  }, [data]);

  const pageData = useMemo(() => buildPages(jobs), [jobs]);
  const totalPages = pageData.length;

  const {
    currentPage,
    handleSnapToItem,
    setCurrentPage,
  } = usePaginationController({
    totalPages,
    pageWidth,
    layoutAnimationDuration: 220,
  });

  useEffect(() => {
    if (refreshKey === undefined || refreshKey <= 0) return;
    const timer = setTimeout(() => {
      prefetchMarkerRef.current = '';
      setCurrentPage(1);
      flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
    }, 100);

    return () => clearTimeout(timer);
  }, [refreshKey, setCurrentPage]);

  const maybePrefetchNextBatch = useCallback((activePage: number) => {
    if (!hasNextPage || isFetchingNextPage) return;

    const loadedItems = jobs.length;
    if (loadedItems === 0) return;

    const viewedItems = Math.min(activePage * CARD_PER_PAGE, loadedItems);
    const remainingItems = Math.max(0, loadedItems - viewedItems);
    const remainingRatio = remainingItems / loadedItems;

    if (remainingRatio > PREFETCH_TRIGGER_RATIO) return;

    const marker = `${activePage}-${loadedItems}`;
    if (prefetchMarkerRef.current === marker) return;

    prefetchMarkerRef.current = marker;
    void fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, jobs.length, fetchNextPage]);

  useEffect(() => {
    maybePrefetchNextBatch(currentPage);
  }, [currentPage, maybePrefetchNextBatch]);

  const handleMomentumScrollEnd = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (pageWidth <= 0) return;

    const offsetX = event.nativeEvent.contentOffset.x;
    const pageIndex = Math.max(0, Math.round(offsetX / pageWidth));
    const page = pageIndex + 1;

    handleSnapToItem(pageIndex);
    maybePrefetchNextBatch(page);
  }, [pageWidth, handleSnapToItem, maybePrefetchNextBatch]);

  const handleViewAll = useCallback(() => {
    const sortParam = viewAllParams.sort;
    const sortBy = sortParam ? HOME_SORT_BY_PARAM[sortParam] ?? sortParam : undefined;
    if (sortBy) {
      useFilterStore.getState().setSortBy(sortBy);
    }
    try {
      router.push({
        pathname: '/jobs/[jobtype]',
        params: {
          ...viewAllParams,
          ...(sortBy ? { sort: sortBy } : {}),
        },
      });
    } catch (err: unknown) {
      // debug log to capture navigation params and error stack
      // eslint-disable-next-line no-console
      console.error('[JobsHorizontalSection] handleViewAll navigation failed', { viewAllParams, sortBy }, err instanceof Error ? err.stack : err);
      throw err;
    }
  }, [router, viewAllParams]);

  const handleCardPress = useCallback((job: JobListItemDto) => {
    setJobs(jobs, sectionId);
    onJobPress(job);
  }, [jobs, onJobPress, sectionId, setJobs]);

  const renderPage = useCallback(({ item: pageItems }: { item: JobListItemDto[] }) => (
    <View style={pageWidthStyle}>
      {pageItems.map((job) => (
        <CardComponent
          key={`${sectionId}-job-${job.id}`}
          job={job}
          onPress={handleCardPress}
          jobTypeLabel={getJobTypeLabel(job, jobTypeNameById)}
        />
      ))}
    </View>
  ), [sectionId, CardComponent, handleCardPress, getJobTypeLabel, jobTypeNameById, pageWidthStyle]);

  const getItemLayout = useCallback((_: ArrayLike<JobListItemDto[]> | null | undefined, index: number) => ({
    length: pageWidth,
    offset: pageWidth * index,
    index,
  }), [pageWidth]);

  return (
    <View className="bg-white px-lg pt-xl pb-lg gap-md">
      <View className="flex-row justify-between items-center gap-2">
        <Text className="flex-1 text-lg font-bold text-brand-deep" numberOfLines={2}>{title}</Text>
        <TouchableOpacity className="flex-row items-center gap-1" onPress={handleViewAll}>
          <Text className="text-xs font-medium text-brand-bright">Xem tất cả</Text>
          <Icon name="ChevronRight" size={12} color={colors.brandBright} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View className="py-2xl items-center">
          <ActivityIndicator size="small" color={colors.spinner} />
        </View>
      ) : null}

      {isError ? (
        <View className="py-2xl items-center gap-sm">
          <Text className="text-sm text-status-dangerDeep">{error?.message || 'Không tải được dữ liệu'}</Text>
          <TouchableOpacity onPress={() => refetch()}>
            <Text className="text-sm font-semibold text-brand-bright">Thử lại</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {!isLoading && !isError && totalPages === 0 ? (
        <View className="py-2xl items-center">
          <Text className="text-sm text-text-subtle">Chưa có tin đăng phù hợp</Text>
        </View>
      ) : null}

      {!isLoading && !isError && totalPages > 0 ? (
        <>
          <FlatList
            ref={flatListRef}
            data={pageData}
            horizontal
            pagingEnabled
            nestedScrollEnabled
            decelerationRate="fast"
            onMomentumScrollEnd={handleMomentumScrollEnd}
            showsHorizontalScrollIndicator={false}
            keyExtractor={(_, index) => `${sectionId}-page-${index + 1}`}
            renderItem={renderPage}
            getItemLayout={getItemLayout}
            initialNumToRender={1}
            maxToRenderPerBatch={1}
            windowSize={2}
            removeClippedSubviews
          />

          <PaginationDots
            totalPages={totalPages}
            currentPage={currentPage}
            maxVisibleDots={MAX_VISIBLE_DOTS}
            wrapperClassName="mt-xs items-center justify-center"
          />
        </>
      ) : null}
    </View>
  );
});

JobsHorizontalSection.displayName = 'JobsHorizontalSection';
