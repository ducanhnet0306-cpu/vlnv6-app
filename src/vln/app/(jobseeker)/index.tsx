import React, { useRef, useState, useMemo, useCallback, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { Stack, useRouter } from 'expo-router';
import { FlatList, LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FilterModal } from '@/components/filter/filter-modal';
import { CreateProfileSectionRef } from '@/components/home/create-profile-section';
import { HomeScrollContent } from '@/components/home/home-scroll-content';
import SearchFilterHeader from '@/components/ui/search-filter-header';
import { HOME_DEFAULT_JOBTYPE_SLUG, HOME_REFRESH_QUERY_KEYS } from '@/constants/home';
import { createSafeTopPadding } from '@/constants/styles';
import { useGetFilterValues } from '@/hooks/services/use-filter-service';
import { useFilterTags } from '@/hooks/use-job-listing';
import { useFilterStore } from '@/store/use-filter-store';
import { buildJobDetailParams } from '@/lib/utils/home-navigation';
import { buildJobTypeNameMap } from '@/lib/utils/job-list';
import { QuickLinkDto } from '@/types/filter-dto';
import { JobListItemDto } from '@/types/job-dto';
import { SearchFilterModal } from '@/components/filter/search-filter-modal';

const EMPTY_QUICK_LINKS: QuickLinkDto[] = [];
const HOME_SCROLL_NOTIFY_STEP = 24;
const HOME_REFRESH_INDICATOR_MIN_MS = 300;
const HOME_REFRESH_INDICATOR_MAX_WAIT_MS = 900;
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export default function JobSeekerHomeScreen() {
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<FlatList<{ id: string }>>(null);
  const scrollToTopRef = useRef<(() => void) | null>(null);
  const lastNotifiedScrollYRef = useRef(0);
  const createProfileRef = useRef<CreateProfileSectionRef>(null);
  const stickyVisibleRef = useRef(false);
  const [showStickyHeader, setShowStickyHeader] = useState(false);
  const headerThresholdRef = useRef(60);
  const industryThresholdRef = useRef<number | null>(null);
  const searchButtonThresholdRef = useRef<number | null>(null);
  const headerTopYRef = useRef(0);
  const isRefreshingRef = useRef(false);
  const lastSearchSignatureRef = useRef('');
  const router = useRouter();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [homeRefreshKey, setHomeRefreshKey] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { data: quickLinks, refetch: refetchQuickLinks } = useGetFilterValues();
  const appliedFilters = useFilterStore((s) => s.appliedFilters);
  const advancedFilterVisible = useFilterStore((s) => s.advancedFilterVisible);
  const basicFilterVisible = useFilterStore((s) => s.basicFilterVisible);
  const openAdvancedFilter = useFilterStore((s) => s.openAdvancedFilter);
  const openBasicFilter = useFilterStore((s) => s.openBasicFilter);
  const quickLinksData = quickLinks ?? EMPTY_QUICK_LINKS;
  const jobTypeNameById = useMemo(() => buildJobTypeNameMap(quickLinksData), [quickLinksData]);
  const { count: filterCount } = useFilterTags(appliedFilters);
  const safeTopStyle = useMemo(() => createSafeTopPadding(insets.top), [insets.top]);

  const handleScroll = useCallback((scrollY: number) => {
    const stickyTrigger = searchButtonThresholdRef.current ?? industryThresholdRef.current ?? headerThresholdRef.current;
    const next = scrollY >= stickyTrigger;
    if (stickyVisibleRef.current === next) {
      return;
    }
    stickyVisibleRef.current = next;
    setShowStickyHeader(next);
  }, []);

  const handleJobPress = useCallback((job: JobListItemDto) => {
    const { jobtype, detail } = buildJobDetailParams(job);
    if (!detail) return;
    router.push({
      pathname: '/jobs/[jobtype]/[detail]',
      params: { jobtype, detail, id: job.id },
    });
  }, [router]);

  const handleSearch = useCallback((keywordInput: string = '') => {
    const normalizedKeyword = keywordInput.trim();
    setSearchKeyword((prev) => (prev === normalizedKeyword ? prev : normalizedKeyword));
    useFilterStore.getState().setSearchKeyword(normalizedKeyword);
    const params: { jobtype: string; keyword?: string } = { jobtype: HOME_DEFAULT_JOBTYPE_SLUG };
    if (normalizedKeyword) {
      params.keyword = normalizedKeyword;
    }
    const signature = `${params.jobtype}|${params.keyword || ''}`;
    const navigate = signature === lastSearchSignatureRef.current ? router.replace : router.push;
    lastSearchSignatureRef.current = signature;
    navigate({
      pathname: '/jobs/[jobtype]',
      params,
    });
  }, [router]);

  const handleHomeRefresh = useCallback(async () => {
    // Chặn gọi refresh chồng nhau khi người dùng kéo làm mới liên tiếp.
    if (isRefreshingRef.current) {
      return;
    }
    isRefreshingRef.current = true;
    scrollToTopRef.current?.();
    lastNotifiedScrollYRef.current = 0;
    stickyVisibleRef.current = false;
    setShowStickyHeader(false);
    setIsRefreshing(true);
    setHomeRefreshKey((prev) => prev + 1);
    createProfileRef.current?.reset();
    const refreshStartTime = Date.now();
    try {
      const refreshTasks = Promise.all([
        refetchQuickLinks(),
        ...HOME_REFRESH_QUERY_KEYS.map((queryKey) =>
          queryClient.invalidateQueries({ queryKey, refetchType: 'active' })
        )
      ]).catch(() => undefined);

      await Promise.race([
        refreshTasks,
        wait(HOME_REFRESH_INDICATOR_MAX_WAIT_MS),
      ]);

      const elapsed = Date.now() - refreshStartTime;
      if (elapsed < HOME_REFRESH_INDICATOR_MIN_MS) {
        await wait(HOME_REFRESH_INDICATOR_MIN_MS - elapsed);
      }
    } finally {
      isRefreshingRef.current = false;
      setIsRefreshing(false);
    }
  }, [queryClient, refetchQuickLinks]);

  const handleHomeHeaderLayout = useCallback((event: LayoutChangeEvent) => {
    const { y, height } = event.nativeEvent.layout;
    headerTopYRef.current = y;
    const nextThreshold = Math.max(0, y + height - 8);
    if (headerThresholdRef.current === nextThreshold) {
      return;
    }
    headerThresholdRef.current = nextThreshold;
    handleScroll(lastNotifiedScrollYRef.current);
  }, [handleScroll]);

  const handleSearchButtonLayout = useCallback((event: LayoutChangeEvent) => {
    const { y, height } = event.nativeEvent.layout;
    const nextThreshold = Math.max(0, headerTopYRef.current + y + height * 0.3);
    if (searchButtonThresholdRef.current === nextThreshold) {
      return;
    }
    searchButtonThresholdRef.current = nextThreshold;
    handleScroll(lastNotifiedScrollYRef.current);
  }, [handleScroll]);

  const handleIndustryHeaderLayout = useCallback((event: LayoutChangeEvent) => {
    const { y } = event.nativeEvent.layout;
    const nextThreshold = Math.max(0, headerTopYRef.current + y);
    if (industryThresholdRef.current === nextThreshold) {
      return;
    }
    industryThresholdRef.current = nextThreshold;
    handleScroll(lastNotifiedScrollYRef.current);
  }, [handleScroll]);

  const handleNativeScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const scrollY = event.nativeEvent.contentOffset.y;
    // Chỉ thông báo theo nhịp để giảm số lần setState cho sticky header.
    const shouldNotify = scrollY <= 0 || Math.abs(scrollY - lastNotifiedScrollYRef.current) >= HOME_SCROLL_NOTIFY_STEP;
    if (!shouldNotify) {
      return;
    }
    lastNotifiedScrollYRef.current = scrollY;
    handleScroll(scrollY);
  }, [handleScroll]);

  useEffect(() => {
    scrollToTopRef.current = () => {
      scrollViewRef.current?.scrollToOffset({ offset: 0, animated: false });
    };

    return () => {
      scrollToTopRef.current = null;
    };
  }, []);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" hidden={false} translucent backgroundColor="transparent" />

      {showStickyHeader && (
        <View
          className="absolute top-0 left-0 right-0 bg-white z-header border-b border-background-divider"
          style={safeTopStyle}
        >
          <SearchFilterHeader
            onPressAdvancedFilter={openAdvancedFilter}
            onPressBasicFilter={openBasicFilter}
            filterCount={filterCount}
          />
        </View>
      )}

      <HomeScrollContent
        scrollViewRef={scrollViewRef}
        onScroll={handleNativeScroll}
        isRefreshing={isRefreshing}
        onRefresh={handleHomeRefresh}
        onHomeHeaderLayout={handleHomeHeaderLayout}
        homeRefreshKey={homeRefreshKey}
        searchKeyword={searchKeyword}
        onSearch={handleSearch}
        quickLinksData={quickLinksData}
        onSearchButtonLayout={handleSearchButtonLayout}
        onIndustryHeaderLayout={handleIndustryHeaderLayout}
        createProfileRef={createProfileRef}
        onJobPress={handleJobPress}
        jobTypeNameById={jobTypeNameById}
      />

      {advancedFilterVisible && <FilterModal />}
      {basicFilterVisible && <SearchFilterModal />}
    </>
  );
}
