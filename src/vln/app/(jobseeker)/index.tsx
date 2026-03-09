import React, { useRef, useState, useMemo, useCallback } from 'react';
import { FlatList, ImageBackground, Modal, Pressable, TextInput, TouchableOpacity } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { HomeHeader } from '@/components/home/home-header';
import { buildJobTypeNameMap } from '@/components/home/latest-jobs';
import { LatestJobsSection } from '@/components/home/latest-jobs-section';
import { EnterpriseJobsSection } from '@/components/home/enterprise-jobs-section';
import { BestJobsSection } from '@/components/home/best-jobs-section';
import { StickyHeader } from '@/components/home/sticky-header';
import { LocationModal } from '@/components/home/location-modal';
import { Text, View } from '@/components/ui/themed';
import { StatusBar } from 'expo-status-bar';
import InfinityScrollListHome from '@/components/ui/infinity-scroll-list-home';
import { useGetFilterValues, useGetCitiesConfig } from '@/hooks/services/use-filter-service';
import { CityDto } from '@/types/location-dto';
import { JobListItemDto } from '@/types/job-dto';
import { API_ENDPOINTS } from '@/constants/api';
import { ListResponse } from '@/types/response-type';
import { useFilterStore } from '@/store/use-filter-store';
import { CreateProfileSection, CreateProfileSectionRef } from '@/components/home/create-profile-section';

const DEFAULT_JOBTYPE_SLUG = 'tat-ca-viec-lam';

type HomeContentItem = {
  id: string;
};

const HOME_CONTENT_ITEMS: HomeContentItem[] = [
  { id: 'best-jobs' },
  { id: 'enterprise-jobs' },
  { id: 'create-profile' },
  { id: 'latest-jobs' },
];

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
    jobtype: urlJobtype || DEFAULT_JOBTYPE_SLUG,
    detail,
  };
};

export default function JobSeekerHomeScreen() {
  const queryClient = useQueryClient();
  const scrollToTopRef = useRef<(() => void) | null>(null);
  const createProfileRef = useRef<CreateProfileSectionRef>(null);
  const [showStickyHeader, setShowStickyHeader] = useState(false);
  const [forceHideStickyHeader, setForceHideStickyHeader] = useState(false);
  const [headerThreshold, setHeaderThreshold] = useState(60);
  const [industryThreshold, setIndustryThreshold] = useState<number | null>(null);
  const [searchButtonThreshold, setSearchButtonThreshold] = useState<number | null>(null);
  const headerTopYRef = useRef(0);
  const router = useRouter();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [homeRefreshKey, setHomeRefreshKey] = useState(0);
  const { data: quickLinks, refetch: refetchQuickLinks } = useGetFilterValues();
  const jobTypeNameById = useMemo(() => buildJobTypeNameMap(quickLinks || []), [quickLinks]);
  
  const stableFilters = useMemo(() => ({ section: 'home-content' }), []);
  const queryKey = useMemo(() => ['jobseeker-home-content'], []);
  const queryFn = useCallback(async ({ pageParam = 1 }: { pageParam: number }): Promise<ListResponse<HomeContentItem>> => ({
    items: pageParam === 1 ? HOME_CONTENT_ITEMS : [],
    hasMore: false,
    nextPage: undefined,
    totalPage: 1,
    total: HOME_CONTENT_ITEMS.length,
  }), []);

  // Location logic lifted for StickyHeader
  const { data: cities, isLoading: isCitiesLoading, error: citiesError, refetch: refetchCities } = useGetCitiesConfig();
  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState<CityDto | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<CityDto | null>(null);
  const [activeCity, setActiveCity] = useState<CityDto | null>(null);
  const [lastLocationStep, setLastLocationStep] = useState<'city' | 'district'>('city');

  const allCities = cities || [];
  const cityOptions = allCities.filter((item) => item.parent === 0 || item.parent === undefined);
  const activeDistricts = activeCity ? allCities.filter((item) => item.parent === activeCity.id) : [];
  const showDistricts = !!activeCity;

  const handleScroll = useCallback((scrollY: number) => {
    const isAboveHeader = scrollY <= headerThreshold;
    const stickyTrigger = searchButtonThreshold ?? industryThreshold ?? headerThreshold;

    if (forceHideStickyHeader && isAboveHeader) {
      setForceHideStickyHeader(false);
    }

    if (forceHideStickyHeader) {
      setShowStickyHeader(false);
      return;
    }

    setShowStickyHeader((prev) => {
      if (scrollY >= stickyTrigger && !prev) return true;
      if (scrollY < stickyTrigger && prev) return false;
      return prev;
    });
  }, [
    forceHideStickyHeader,
    headerThreshold,
    industryThreshold,
    searchButtonThreshold,
  ]);

  // Location handlers
  const closeLocationModal = () => {
    setIsLocationOpen(false);
  };

  const handleSelectCity = (item: CityDto) => {
    const hasChildren = allCities.some((child) => child.parent === item.id);
    setSelectedCity(item);
    setSelectedDistrict(null);
    if (hasChildren) {
      setActiveCity(item);
      setLastLocationStep('district');
      return;
    }
    setLastLocationStep('city');
    closeLocationModal();
  };

  const handleSelectDistrict = (item: CityDto) => {
    if (!activeCity) return;
    setSelectedCity(activeCity);
    setSelectedDistrict(item);
    setLastLocationStep('district');
    closeLocationModal();
  };

  const handleSelectAllDistricts = () => {
    if (!activeCity) return;
    setSelectedCity(activeCity);
    setSelectedDistrict(null);
    setLastLocationStep('district');
    closeLocationModal();
  };

  const handleSelectNational = () => {
    setSelectedCity(null);
    setSelectedDistrict(null);
    setLastLocationStep('city');
    closeLocationModal();
  };

  const handleBackToCities = () => {
    setActiveCity(null);
  };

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

    const cityId = selectedCity?.id;
    const districtId = selectedDistrict?.id;
    const cityName = selectedCity?.name;
    const districtName = selectedDistrict?.name;
    const params: Record<string, string> = {
      jobtype: DEFAULT_JOBTYPE_SLUG,
    };

    if (normalizedKeyword) params.keyword = normalizedKeyword;
    if (cityId) params.cityId = String(cityId);
    if (cityName) params.cityName = cityName;
    if (districtId) params.districtId = String(districtId);
    if (districtName) params.districtName = districtName;

    router.push({
      pathname: '/jobs/[jobtype]',
      params,
    } as any);
  }, [selectedCity, selectedDistrict, router]);

  const handleHomeRefresh = useCallback(() => {
    scrollToTopRef.current?.();
    setShowStickyHeader(false);
    setForceHideStickyHeader(false);
    setHomeRefreshKey((prev) => prev + 1);
    createProfileRef.current?.reset();
    void refetchQuickLinks();
    void refetchCities();
    void queryClient.refetchQueries({ queryKey: ['banners', API_ENDPOINTS.BANNER.HOME_CODE], type: 'active' });
    void queryClient.refetchQueries({ queryKey: ['home-best-jobs-horizontal'], type: 'active' });
    void queryClient.refetchQueries({ queryKey: ['home-enterprise-jobs-horizontal'], type: 'active' });
    void queryClient.refetchQueries({ queryKey: ['home-latest-jobs-horizontal'], type: 'active' });
  }, [queryClient, refetchQuickLinks, refetchCities]);

  const renderHomeHeader = useCallback(
    () => (
      <View
        key={`home-refresh-${homeRefreshKey}`}
        onLayout={(event) => {
          const { y, height } = event.nativeEvent.layout;
          headerTopYRef.current = y;
          setHeaderThreshold(Math.max(0, y + height - 8));
        }}
      >
        <HomeHeader
          refreshKey={homeRefreshKey}
          defaultKeyword={searchKeyword}
          onSearch={handleSearch}
          industries={quickLinks || []}
          onSearchButtonLayout={(event) => {
            const { y, height } = event.nativeEvent.layout;
            setSearchButtonThreshold(Math.max(0, headerTopYRef.current + y + height * 0.3));
          }}
          onIndustryHeaderLayout={(event) => {
            const { y } = event.nativeEvent.layout;
            setIndustryThreshold(Math.max(0, headerTopYRef.current + y));
          }}
        />
      </View>
    ),
    [handleSearch, searchKeyword, quickLinks, homeRefreshKey],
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
          quickLinks={quickLinks || []}
        />
      );
    }

    return <View />;
  }, [handleJobPress, homeRefreshKey, jobTypeNameById, quickLinks]);

  const keyExtractor = useCallback((item: HomeContentItem) => item.id, []);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" hidden={false} translucent backgroundColor="transparent" />

      <StickyHeader
        visible={showStickyHeader && !forceHideStickyHeader}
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
        removeClippedSubviews={false}
        windowSize={10}
        initialNumToRender={3}
        maxToRenderPerBatch={3}
        updateCellsBatchingPeriod={50}
        onRefresh={handleHomeRefresh}
        filters={stableFilters}
        queryKey={queryKey}
        queryFn={queryFn}
        queryOptions={{
          staleTime: 30 * 60 * 1000,
          gcTime: 60 * 60 * 1000,
          refetchOnWindowFocus: false,
          refetchOnReconnect: false,
          refetchOnMount: false,
        }}
        onEndReachedThreshold={0.1}
        showEndReachedMessage={false}
        renderItem={renderHomeContentItem}
        keyExtractor={keyExtractor}
        renderListHeader={renderHomeHeader}
        onScrollYChange={handleScroll}
        scrollToTopRef={scrollToTopRef}
      />

      <LocationModal
        visible={isLocationOpen}
        onClose={closeLocationModal}
        showDistricts={showDistricts}
        activeDistricts={activeDistricts}
        cityOptions={cityOptions}
        selectedCity={selectedCity}
        selectedDistrict={selectedDistrict}
        activeCity={activeCity}
        isLoading={isCitiesLoading}
        error={citiesError}
        onSelectCity={handleSelectCity}
        onSelectDistrict={handleSelectDistrict}
        onSelectAllDistricts={handleSelectAllDistricts}
        onSelectNational={handleSelectNational}
        onBackToCities={handleBackToCities}
      />
    </>
  );
}
