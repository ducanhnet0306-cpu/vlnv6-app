import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { TouchableOpacity } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { HomeHeader } from '@/components/home/home-header';
import { JobCard, buildJobTypeNameMap, getJobTypeLabel } from '@/components/home/latest-jobs';
import { StickyHeader } from '@/components/home/sticky-header';
import { LocationModal } from '@/components/home/location-modal';
import { View, Text } from '@/components/ui/themed';
import { Icon } from '@/components/ui/icon';
import { StatusBar } from 'expo-status-bar';
import InfinityScrollListHome from '@/components/ui/infinity-scroll-list-home';
import { useGetFilterValues, useGetCitiesConfig } from '@/hooks/services/use-filter-service';
import { CityDto } from '@/types/location-dto';
import colors from '@/constants/colors';
import { JobListItemDto } from '@/types/job-dto';
import { PAGINATION, DEFAULT_CATEGORY_ID, DEFAULT_SUBCATEGORY_ID, API_ENDPOINTS } from '@/constants/api';
import { jobService } from '@/services/job-service';
import { transformListResponse } from '@/lib/utils/transfomer';
import { normalizeJob } from '@/lib/utils/normalize-job';
import { useFilterStore } from '@/store/use-filter-store';

const DEFAULT_JOBTYPE_SLUG = 'tat-ca-viec-lam';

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
  const stableFilters = useMemo(() => ({}), []);
  const limit = 18;
  const queryKey = useMemo(
    () => [
      'latest-jobs-section',
      { limit, category_id: DEFAULT_CATEGORY_ID, subcategory_id: DEFAULT_SUBCATEGORY_ID },
    ],
    [limit]
  );
  const queryFn = async ({ pageParam = 1 }: { pageParam: number }) => {
    const offset = (pageParam - 1) * limit;
    const data = await jobService.getLatestJobs<any>({
      limit,
      offset,
      category_id: DEFAULT_CATEGORY_ID,
      subcategory_id: DEFAULT_SUBCATEGORY_ID,
    });
    const items: any[] =
      Array.isArray(data?.items) ? data.items :
        Array.isArray(data?.data?.items) ? data.data.items :
          Array.isArray(data) ? data : [];
    const total: number =
      typeof data?.total === 'number' ? data.total :
        typeof data?.data?.total === 'number' ? data.data.total :
          items.length;
    return transformListResponse<JobListItemDto>({
      data: { items: items.map(normalizeJob), total } as any,
      page: pageParam,
      pageSize: limit,
    });
  };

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
  const locationName = selectedDistrict?.name || selectedCity?.name || 'Toàn Quốc';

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
  const openLocationModal = useCallback(() => {
    if (lastLocationStep === 'district' && selectedCity) {
      setActiveCity(selectedCity);
    } else {
      setActiveCity(null);
    }
    setIsLocationOpen(true);
  }, [lastLocationStep, selectedCity]);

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
    void refetchQuickLinks();
    void refetchCities();
    void queryClient.refetchQueries({ queryKey: ['banners', API_ENDPOINTS.BANNER.HOME_CODE], type: 'active' });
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

  const renderLatestJobsItem = useCallback(({ item, index }: { item: JobListItemDto; index: number }) => (
    <>
      {index === 0 && (
        <>
          <View className="h-2xl bg-background-band" />
          <View className="bg-white px-lg pt-5 mb-2">
            <View className="flex-row justify-between items-center">
              <Text className="text-lg font-bold text-brand-deep">Việc làm mới nhất</Text>
              <TouchableOpacity
                className="flex-row items-center gap-1"
                onPress={() => router.push(`/jobs/[jobtype]?jobtype=${DEFAULT_JOBTYPE_SLUG}&sort=latest` as any)}
              >
                <Text className="text-xs font-medium text-brand-bright">Xem tất cả</Text>
                <Icon name="ChevronRight" size={12} color={colors.hyperlink} />
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}
      <View className="bg-white px-lg">
        <JobCard
          job={item}
          onPress={handleJobPress}
          jobTypeLabel={getJobTypeLabel(item, jobTypeNameById)}
        />
      </View>
      {index === 9 ? <View /> : null}
    </>
  ), [handleJobPress, jobTypeNameById, router]);

  const keyExtractor = useCallback((item: any, index: number) => `${item.id}-${index}`, []);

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
        windowSize={15}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        updateCellsBatchingPeriod={50}
        onRefresh={handleHomeRefresh}
        filters={stableFilters}
        queryKey={queryKey}
        queryFn={queryFn}
        queryOptions={{
          staleTime: 5 * 60 * 1000,
          gcTime: 30 * 60 * 1000,
          refetchOnWindowFocus: false,
          refetchOnReconnect: false,
          refetchOnMount: false,
        }}
        onEndReachedThreshold={0.4}
        renderItem={renderLatestJobsItem}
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
