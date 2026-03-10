import React, { useRef, useState, useMemo, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { Stack, useRouter } from 'expo-router';
import { HomeHeader } from '@/components/home/home-header';
import { BestJobsSection } from '@/components/home/best-jobs-section';
import { CreateProfileSection, CreateProfileSectionRef } from '@/components/home/create-profile-section';
import { EnterpriseJobsSection } from '@/components/home/enterprise-jobs-section';
import { LatestJobsSection } from '@/components/home/latest-jobs-section';
import { StickyHeader } from '@/components/home/sticky-header';
import InfinityScrollListHome from '@/components/ui/infinity-scroll-list-home';
import { View } from '@/components/ui/themed';
import { API_ENDPOINTS } from '@/constants/api';
import { HOME_DEFAULT_JOBTYPE_SLUG, HOME_SECTION_QUERY_KEYS } from '@/constants/home';
import { useGetFilterValues } from '@/hooks/services/use-filter-service';
import { useFilterStore } from '@/store/use-filter-store';
import { buildJobTypeNameMap } from '@/lib/utils/job-list';
import { QuickLinkDto } from '@/types/filter-dto';
import { JobListItemDto } from '@/types/job-dto';

type HomeContentItem = {
  id: string;
};

const HOME_CONTENT_ITEMS: HomeContentItem[] = [
  { id: 'best-jobs' },
  { id: 'enterprise-jobs' },
  { id: 'create-profile' },
  { id: 'latest-jobs' },
];
const EMPTY_QUICK_LINKS: QuickLinkDto[] = [];
const HOME_LIST_QUERY_OPTIONS = {
  staleTime: Number.POSITIVE_INFINITY,
  gcTime: Number.POSITIVE_INFINITY,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  refetchOnMount: false,
  retry: false,
} as const;

const buildJobDetailParams = (job: JobListItemDto) => {
  const rawUrl = job.url ?? '';
  const normalizedUrl = rawUrl.replace(/^https?:\/\/[^/]+/i, '');
  const segments = normalizedUrl.split('/').filter(Boolean);
  const urlDetail = segments.length ? segments[segments.length - 1] : undefined;
  const urlJobtype = segments.length > 1 ? segments[segments.length - 2] : undefined;

  const stripQueryHash = (value?: string) => value?.split('?')[0].split('#')[0];
  let detail = stripQueryHash(urlDetail);
  const fallbackId = job.id ? String(job.id) : undefined;

  if (detail) {
    if (/^\d+$/.test(detail)) {
      detail = `job-id${detail}`;
    } else if (!/-id\d+/.test(detail) && fallbackId) {
      detail = `job-id${fallbackId}`;
    }
  } else if (fallbackId) {
    detail = `job-id${fallbackId}`;
  }

  return {
    jobtype: urlJobtype || HOME_DEFAULT_JOBTYPE_SLUG,
    detail,
  };
};

export default function JobSeekerHomeScreen() {
  const queryClient = useQueryClient();
  const scrollToTopRef = useRef<(() => void) | null>(null);
  const createProfileRef = useRef<CreateProfileSectionRef>(null);
  const stickyVisibleRef = useRef(false);
  const [showStickyHeader, setShowStickyHeader] = useState(false);
  const [headerThreshold, setHeaderThreshold] = useState(60);
  const [industryThreshold, setIndustryThreshold] = useState<number | null>(null);
  const [searchButtonThreshold, setSearchButtonThreshold] = useState<number | null>(null);
  const headerTopYRef = useRef(0);
  const router = useRouter();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [homeRefreshKey, setHomeRefreshKey] = useState(0);
  const { data: quickLinks, refetch: refetchQuickLinks } = useGetFilterValues();
  const quickLinksData = quickLinks ?? EMPTY_QUICK_LINKS;
  const jobTypeNameById = useMemo(() => buildJobTypeNameMap(quickLinksData), [quickLinksData]);

  const handleScroll = useCallback((scrollY: number) => {
    const stickyTrigger = searchButtonThreshold ?? industryThreshold ?? headerThreshold;
    const next = scrollY >= stickyTrigger;
    if (stickyVisibleRef.current === next) {
      return;
    }
    stickyVisibleRef.current = next;
    setShowStickyHeader(next);
  }, [
    headerThreshold,
    industryThreshold,
    searchButtonThreshold,
  ]);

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
    setSearchKeyword(normalizedKeyword);
    useFilterStore.getState().setSearchKeyword(normalizedKeyword);
    const params: { jobtype: string; keyword?: string } = { jobtype: HOME_DEFAULT_JOBTYPE_SLUG };
    if (normalizedKeyword) {
      params.keyword = normalizedKeyword;
    }

    router.push({
      pathname: '/jobs/[jobtype]',
      params,
    });
  }, [router]);

  const handleHomeRefresh = useCallback(() => {
    scrollToTopRef.current?.();
    stickyVisibleRef.current = false;
    setShowStickyHeader(false);
    setHomeRefreshKey((prev) => prev + 1);
    createProfileRef.current?.reset();
    void refetchQuickLinks();
    void queryClient.invalidateQueries({ queryKey: ['banners', API_ENDPOINTS.BANNER.HOME_CODE], refetchType: 'active' });
    void queryClient.invalidateQueries({ queryKey: HOME_SECTION_QUERY_KEYS.bestJobsHorizontal, refetchType: 'active' });
    void queryClient.invalidateQueries({ queryKey: HOME_SECTION_QUERY_KEYS.enterpriseJobsHorizontal, refetchType: 'active' });
    void queryClient.invalidateQueries({ queryKey: HOME_SECTION_QUERY_KEYS.latestJobsHorizontal, refetchType: 'active' });
  }, [queryClient, refetchQuickLinks]);

  const renderHomeHeader = useCallback(
    () => (
      <View
        onLayout={(event) => {
          const { y, height } = event.nativeEvent.layout;
          headerTopYRef.current = y;
          const nextThreshold = Math.max(0, y + height - 8);
          setHeaderThreshold((prev) => (prev === nextThreshold ? prev : nextThreshold));
        }}
      >
        <HomeHeader
          refreshKey={homeRefreshKey}
          defaultKeyword={searchKeyword}
          onSearch={handleSearch}
          industries={quickLinksData}
          onSearchButtonLayout={(event) => {
            const { y, height } = event.nativeEvent.layout;
            const nextThreshold = Math.max(0, headerTopYRef.current + y + height * 0.3);
            setSearchButtonThreshold((prev) => (prev === nextThreshold ? prev : nextThreshold));
          }}
          onIndustryHeaderLayout={(event) => {
            const { y } = event.nativeEvent.layout;
            const nextThreshold = Math.max(0, headerTopYRef.current + y);
            setIndustryThreshold((prev) => (prev === nextThreshold ? prev : nextThreshold));
          }}
        />
      </View>
    ),
    [handleSearch, searchKeyword, quickLinksData, homeRefreshKey],
  );

  const renderHomeContentItem = useCallback(({ item }: { item: HomeContentItem }) => {
    if (item.id === 'best-jobs') {
      return (
        <View>
          <View className="h-2xl bg-background-band" />
          <BestJobsSection
            onJobPress={handleJobPress}
            jobTypeNameById={jobTypeNameById}
            refreshKey={homeRefreshKey}
          />
        </View>
      );
    }

    if (item.id === 'enterprise-jobs') {
      return (
        <View>
          <View className="h-2xl bg-background-band" />
          <EnterpriseJobsSection
            onJobPress={handleJobPress}
            jobTypeNameById={jobTypeNameById}
            refreshKey={homeRefreshKey}
          />
        </View>
      );
    }

    if (item.id === 'latest-jobs') {
      return (
        <View>
          <View className="h-2xl bg-background-band" />
          <LatestJobsSection
            onJobPress={handleJobPress}
            jobTypeNameById={jobTypeNameById}
            refreshKey={homeRefreshKey}
          />
        </View>
      );
    }

    if (item.id === 'create-profile') {
      return (
        <CreateProfileSection
          ref={createProfileRef}
          quickLinks={quickLinksData}
        />
      );
    }

    return <View />;
  }, [handleJobPress, homeRefreshKey, jobTypeNameById, quickLinksData]);

  const keyExtractor = useCallback((item: HomeContentItem) => item.id, []);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" hidden={false} translucent backgroundColor="transparent" />

      <StickyHeader
        visible={showStickyHeader}
        keyword={searchKeyword}
        onSearch={handleSearch}
      />

      <InfinityScrollListHome
        headerShown={false}
        showStatusBar={false}
        headerTheme="white"
        headerHeight={56}
        initialPage={1}
        enablePullToRefresh={true}
        removeClippedSubviews
        windowSize={7}
        initialNumToRender={3}
        maxToRenderPerBatch={3}
        updateCellsBatchingPeriod={50}
        onRefresh={handleHomeRefresh}
        staticData={HOME_CONTENT_ITEMS}
        queryOptions={HOME_LIST_QUERY_OPTIONS}
        onEndReachedThreshold={0.1}
        showEndReachedMessage={false}
        renderItem={renderHomeContentItem}
        keyExtractor={keyExtractor}
        renderListHeader={renderHomeHeader}
        onScrollYChange={handleScroll}
        scrollNotifyStep={24}
        scrollToTopRef={scrollToTopRef}
      />
    </>
  );
}
