import React, { memo, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  ActivityIndicator,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions
} from 'react-native';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { View, Text } from '@/components/ui/themed';
import { Icon } from '@/components/ui/icon';
import { PaginationDots, usePaginationController } from '@/components/ui/pagination-dots';
import { EnterpriseJobCard, getEnterpriseJobTypeLabel } from '@/components/home/enterprise-jobs';
import colors from '@/constants/colors';
import { JobListItemDto } from '@/types/job-dto';
import { jobService } from '@/services/job-service';
import { normalizeJob } from '@/lib/utils/normalize-job';
import { useJobStore } from '@/store/use-job-store';

const DEFAULT_JOBTYPE_SLUG = 'tat-ca-viec-lam';
const CARD_PER_PAGE = 3;
const INITIAL_LIMIT = 20;
const NEXT_LIMIT = 20;
const PREFETCH_TRIGGER_RATIO = 0.4;
const MAX_VISIBLE_DOTS = 3;
const SCREEN_PADDING_HORIZONTAL = 32;
const QUERY_KEY = ['home-enterprise-jobs-horizontal'] as const;

type EnterpriseJobsPageParam = {
  offset: number;
  limit: number;
};

type EnterpriseJobsPage = {
  items: JobListItemDto[];
  total?: number;
};

type EnterpriseJobsApiShape = {
  items?: unknown[];
  total?: number;
  data?: {
    items?: unknown[];
    total?: number;
  };
} | unknown[] | null;

interface EnterpriseJobsSectionProps {
  jobTypeNameById: Map<number, string>;
  onJobPress: (job: JobListItemDto) => void;
  refreshKey?: number;
}

const styles = StyleSheet.create({
  pageContainer: {
    width: '100%',
  },
});

const extractEnterpriseJobsPayload = (payload: EnterpriseJobsApiShape) => {
  if (Array.isArray(payload)) {
    return { items: payload, total: undefined as number | undefined };
  }

  const response = payload as Exclude<EnterpriseJobsApiShape, unknown[]>;
  const items =
    Array.isArray(response?.items)
      ? response.items
      : Array.isArray(response?.data?.items)
        ? response.data.items
        : [];

  const total = typeof response?.total === 'number'
    ? response.total
    : typeof response?.data?.total === 'number'
      ? response.data.total
      : undefined;

  return { items, total };
};

const buildPages = (items: JobListItemDto[]) => {
  const pages: JobListItemDto[][] = [];
  for (let index = 0; index < items.length; index += CARD_PER_PAGE) {
    pages.push(items.slice(index, index + CARD_PER_PAGE));
  }
  return pages;
};

export const EnterpriseJobsSection = memo(({
  jobTypeNameById,
  onJobPress,
  refreshKey,
}: EnterpriseJobsSectionProps) => {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const pageWidth = Math.max(0, width - SCREEN_PADDING_HORIZONTAL);
  const prefetchMarkerRef = useRef<string>('');
  const setJobs = useJobStore((state) => state.setJobs);
  const flatListRef = useRef<FlatList>(null);
  const queryKey = useMemo(() => [...QUERY_KEY, refreshKey ?? 0] as const, [refreshKey]);

  const queryFn = useCallback(async ({ pageParam }: { pageParam: EnterpriseJobsPageParam }): Promise<EnterpriseJobsPage> => {
    const payload = await jobService.getEnterpriseJobs<EnterpriseJobsApiShape>({
      limit: pageParam.limit,
      offset: pageParam.offset,
    });
    const { items, total } = extractEnterpriseJobsPayload(payload);

    return {
      items: items.map(normalizeJob),
      total,
    };
  }, []);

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
    initialPageParam: { offset: 0, limit: INITIAL_LIMIT } as EnterpriseJobsPageParam,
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

  // Reset to first page when refreshKey changes
  useEffect(() => {
    if (refreshKey !== undefined && refreshKey > 0) {
      const timer = setTimeout(() => {
        setCurrentPage(1);
        flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
      }, 100);
      return () => clearTimeout(timer);
    }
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
    fetchNextPage();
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
    router.push(`/jobs/[jobtype]?jobtype=${DEFAULT_JOBTYPE_SLUG}&sort=enterprise&isCompany=true` as any);
  }, [router]);

  const handleJobPress = useCallback((job: JobListItemDto) => {
    setJobs(jobs);
    onJobPress(job);
  }, [jobs, onJobPress, setJobs]);

  const renderPage = useCallback(({ item: pageItems }: { item: JobListItemDto[] }) => (
    <View style={[styles.pageContainer, { width: pageWidth }]}>
      {pageItems.map((job) => (
        <EnterpriseJobCard
          key={`enterprise-job-${job.id}`}
          job={job}
          onPress={handleJobPress}
          jobTypeLabel={getEnterpriseJobTypeLabel(job, jobTypeNameById)}
        />
      ))}
    </View>
  ), [jobTypeNameById, handleJobPress, pageWidth]);

  const getItemLayout = useCallback((_: ArrayLike<JobListItemDto[]> | null | undefined, index: number) => ({
    length: pageWidth,
    offset: pageWidth * index,
    index,
  }), [pageWidth]);

  return (
    <View className="bg-white px-lg pt-5 pb-4">
      <View className="flex-row justify-between items-center">
        <Text className="text-lg font-bold text-brand-deep">Tin từ doanh nghiệp</Text>
        <TouchableOpacity
          className="flex-row items-center gap-1"
          onPress={handleViewAll}
        >
          <Text className="text-xs font-medium text-brand-bright">Xem tất cả</Text>
          <Icon name="ChevronRight" size={12} color={colors.brandBright} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View className="py-6 items-center">
          <ActivityIndicator size="small" color={colors.spinner} />
        </View>
      ) : null}

      {isError ? (
        <View className="py-6 items-center gap-2">
          <Text className="text-sm text-status-dangerDeep">{error?.message || 'Không tải được dữ liệu'}</Text>
          <TouchableOpacity onPress={() => refetch()}>
            <Text className="text-sm font-semibold text-brand-bright">Thử lại</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {!isLoading && !isError && totalPages === 0 ? (
        <View className="py-6 items-center">
          <Text className="text-sm text-text-subtle">Chưa có tin đăng phù hợp</Text>
        </View>
      ) : null}

      {!isLoading && !isError && totalPages > 0 ? (
        <>
          <FlatList
            key={`enterprise-jobs-flatlist-${refreshKey ?? 0}`}
            ref={flatListRef}
            data={pageData}
            horizontal
            pagingEnabled
            nestedScrollEnabled
            decelerationRate="fast"
            onMomentumScrollEnd={handleMomentumScrollEnd}
            showsHorizontalScrollIndicator={false}
            keyExtractor={(_, index) => `enterprise-jobs-page-${index + 1}`}
            renderItem={renderPage}
            getItemLayout={getItemLayout}
            initialNumToRender={2}
            maxToRenderPerBatch={2}
            windowSize={3}
            removeClippedSubviews
          />

          <PaginationDots
            key={`enterprise-jobs-dots-${refreshKey ?? 0}`}
            totalPages={totalPages}
            currentPage={currentPage}
            maxVisibleDots={MAX_VISIBLE_DOTS}
            wrapperClassName="mt-1 items-center justify-center"
          />
        </>
      ) : null}
    </View>
  );
});

EnterpriseJobsSection.displayName = 'EnterpriseJobsSection';
