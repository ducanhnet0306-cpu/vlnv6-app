import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { TouchableOpacity } from 'react-native';
import { Stack, useRouter } from 'expo-router';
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
import { PAGINATION, DEFAULT_CATEGORY_ID, DEFAULT_SUBCATEGORY_ID } from '@/constants/api';
import { jobService } from '@/services/job-service';
import { transformListResponse } from '@/lib/utils/transfomer';

export default function JobSeekerHomeScreen() {
  const scrollToTopRef = useRef<(() => void) | null>(null);
  const [showStickyHeader, setShowStickyHeader] = useState(false);
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const [forceHideStickyHeader, setForceHideStickyHeader] = useState(false);
  const [headerThreshold, setHeaderThreshold] = useState(60);
  const [industryThreshold, setIndustryThreshold] = useState<number | null>(null);
  const [searchButtonThreshold, setSearchButtonThreshold] = useState<number | null>(null);
  const [scrollTopThreshold, setScrollTopThreshold] = useState<number | null>(null);
  const [showScrollToTopHint, setShowScrollToTopHint] = useState(false);
  const headerTopYRef = useRef(0);
  const hintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();
  const [searchKeyword, setSearchKeyword] = useState('');
  const { data: quickLinks } = useGetFilterValues();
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
  const normalize = (item: any): JobListItemDto => {
    const getId = () => Number(item.id ?? item.classified_id ?? item.code ?? 0);
    const getTitle = () => item.title ?? item.name ?? '';
    const getCreatedAt = () =>
      item.publish_at ??
      item.created_at ??
      item.createdAt ??
      item.published_at ??
      item.publish_time ??
      item.updated_at ??
      new Date().toISOString();
    const getUpdatedAt = () =>
      item.updated_at ?? item.updatedAt ?? item.modified_at ?? item.created_at ?? new Date().toISOString();
    const getCompanyLogo = () => {
      const logo = item.company_image ??
        item.company_logo ??
        item.companyLogo ??
        item.org_logo ??
        item.organization_logo ??
        item.enterprise_logo ??
        '';
      if (!logo) return '';
      if (typeof logo === 'string' && logo.startsWith('http')) return logo;
      return `${process.env.EXPO_PUBLIC_API_URL || ''}${logo}`;
    };
    const getImages = () => {
      let rawImages = [];
      if (Array.isArray(item.images)) rawImages = item.images;
      else if (Array.isArray(item.covers)) rawImages = item.covers;
      else if (item.cover) rawImages = [item.cover];
      else if (item.image) rawImages = [item.image];
      else if (item.media_url) rawImages = [item.media_url];
      
      return rawImages.map((img: string) => {
        if (!img || typeof img !== 'string') return img;
        if (img.startsWith('http')) return img;
        return `${process.env.EXPO_PUBLIC_API_URL || ''}${img}`;
      });
    };
    const getCompanyName = () =>
      item.company_name ??
      item.companyName ??
      item.org_name ??
      item.organization_name ??
      item.enterprise_name ??
      '';
    const getSalary = () =>
      item.salary ??
      item.salary_text ??
      item.price_text ??
      item.price_display ??
      item.priceShow ??
      '';
    const getLocation = () =>
      item.location ??
      item.address ??
      item.city_name ??
      item.city ??
      item.province_name ??
      item.province ??
      item.district_name ??
      item.district ??
      '';
    const labels = Array.isArray(item.labels) ? item.labels : [];
    const serviceIds = Array.isArray(item.service_ids)
      ? item.service_ids
      : item.service_id
        ? [item.service_id]
        : [];
    const isUrgent = serviceIds.includes(7008) || serviceIds.includes(8) || Boolean(item.is_urgent ?? item.urgent);
    const isHot = serviceIds.includes(7016) || Boolean(item.is_hot ?? item.hot);
    const isCompany = item.is_company ?? item.isCompany ?? undefined;
    const isPartner = item.is_partner ?? item.org?.is_partner ?? undefined;
    return {
      id: getId(),
      title: getTitle(),
      description: item.description ?? item.body ?? '',
      price: Number(item.price ?? 0),
      category_id: Number(item.category_id ?? item.categoryId ?? 0),
      subcategory_id: Number(item.subcategory_id ?? item.sub_category_id ?? item.subcategoryId ?? 0),
      category_ids: Array.isArray(item.category_ids) ? item.category_ids : undefined,
      job_types: Array.isArray(item.job_types) ? item.job_types : undefined,
      images: getImages(),
      url: item.url ?? item.slug ?? item.path ?? '',
      created_at: getCreatedAt(),
      updated_at: getUpdatedAt(),
      company_name: getCompanyName(),
      company_logo: getCompanyLogo(),
      salary: getSalary(),
      location: getLocation(),
      is_hot: isHot || labels.includes('hot'),
      is_urgent: isUrgent || labels.includes('urgent'),
      is_partner: typeof isPartner === 'boolean' ? isPartner : Boolean(item.is_partner),
      is_company: typeof isCompany === 'boolean' ? isCompany : undefined,
      service_id: typeof item.service_id === 'number' ? item.service_id : undefined,
      service_ids: serviceIds,
      labels,
    };
  };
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
      data: { items: items.map(normalize), total } as any,
      page: pageParam,
      pageSize: limit,
    });
  };

  // Location logic lifted for StickyHeader
  const { data: cities, isLoading: isCitiesLoading, error: citiesError } = useGetCitiesConfig();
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

  const handleScroll = (scrollY: number) => {

    const isAboveHeader = scrollY <= headerThreshold;
    const stickyTrigger = searchButtonThreshold ?? industryThreshold ?? headerThreshold;
    const scrollToTopTrigger = scrollTopThreshold ?? 500;
    if (forceHideStickyHeader && isAboveHeader) {
      setForceHideStickyHeader(false);
    }

    if (forceHideStickyHeader) {
      if (showStickyHeader) {
        setShowStickyHeader(false);
      }
      return;
    }

    if (scrollY >= stickyTrigger && !showStickyHeader) {
      setShowStickyHeader(true);
    } else if (scrollY < stickyTrigger && showStickyHeader) {
      setShowStickyHeader(false);
    }

    // Show scroll to top button when scrolled deep (e.g. 500px)
    if (scrollY > scrollToTopTrigger && !showScrollToTop) {
      setShowScrollToTop(true);
    } else if (scrollY <= scrollToTopTrigger && showScrollToTop) {
      setShowScrollToTop(false);
    }
  };

  const scrollToTop = () => {
    setForceHideStickyHeader(true);
    setShowStickyHeader(false);
    setShowScrollToTop(false);
    setShowScrollToTopHint(false);
    if (scrollToTopRef.current) {
      scrollToTopRef.current();
    }
  };

  useEffect(() => {
    if (!showScrollToTop) {
      setShowScrollToTopHint(false);
      if (hintTimerRef.current) {
        clearTimeout(hintTimerRef.current);
        hintTimerRef.current = null;
      }
      return;
    }

    setShowScrollToTopHint(true);
    hintTimerRef.current = setTimeout(() => {
      setShowScrollToTopHint(false);
      hintTimerRef.current = null;
    }, 5000);

    return () => {
      if (hintTimerRef.current) {
        clearTimeout(hintTimerRef.current);
        hintTimerRef.current = null;
      }
    };
  }, [showScrollToTop]);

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

  const handleJobPress = useCallback((id: string) => {
    router.push(`/jobs/detail/${id}/job` as any);
  }, [router]);

  const handleSearch = useCallback(() => {
    const cityId = selectedCity?.id;
    const districtId = selectedDistrict?.id;
    const cityName = selectedCity?.name;
    const districtName = selectedDistrict?.name;
    const searchParams = new URLSearchParams();
    searchParams.set('jobtype', 'tat-ca-viec-lam');
    if (searchKeyword) searchParams.set('keyword', searchKeyword);
    if (cityId) searchParams.set('cityId', String(cityId));
    if (cityName) searchParams.set('cityName', cityName);
    if (districtId) searchParams.set('districtId', String(districtId));
    if (districtName) searchParams.set('districtName', districtName);
    router.push(`/jobs/[jobtype]?${searchParams.toString()}` as any);
  }, [selectedCity, selectedDistrict, searchKeyword, router]);

  const renderHomeHeader = useCallback(() => (
    <View
      onLayout={(event) => {
        const { y, height } = event.nativeEvent.layout;
        headerTopYRef.current = y;
        setHeaderThreshold(Math.max(0, y + height - 8));
      }}
    >
      <HomeHeader
        locationName={locationName}
        onOpenLocation={openLocationModal}
        keyword={searchKeyword}
        onKeywordChange={setSearchKeyword}
        onSearch={handleSearch}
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
  ), [locationName, openLocationModal, searchKeyword, handleSearch]);

  const renderLatestJobsItem = useCallback(({ item, index }: { item: JobListItemDto; index: number }) => (
    <>
      {index === 0 && (
        <>
        <View className="h-2xl bg-background-band" />
        <View
          className="bg-white px-lg pt-5 mb-2"
          onLayout={(event) => {
            const { y } = event.nativeEvent.layout;
            setScrollTopThreshold(Math.max(0, y - 8));
          }}
        >
          <View className="flex-row justify-between items-center">
            <Text className="text-lg font-bold text-brand-deep">Việc làm mới nhất</Text>
            <TouchableOpacity
              className="flex-row items-center gap-1"
              onPress={() => router.push(`/jobs/[jobtype]?jobtype=tat-ca-viec-lam&sort=latest` as any)}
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
  ), [router, jobTypeNameById, setScrollTopThreshold]);

  const keyExtractor = useCallback((item: any, index: number) => `${item.id}-${index}`, []);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="light" />

      <StickyHeader
        visible={showStickyHeader && !forceHideStickyHeader}
        locationName={locationName}
        onOpenLocation={openLocationModal}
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
        onRefresh={() => {
          // Only refetch jobs; do not touch banners
        }}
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

      {showScrollToTop && (
        <View className="absolute bottom-5 right-5 flex-row items-center gap-1 z-header">
          {showScrollToTopHint && (
            <View className="bg-black/50 px-3 py-1.5 rounded-full">
              <Text className="text-white text-xs">Nhấn để quay về tin đầu tiên</Text>
            </View>
          )}
          <TouchableOpacity
            className="w-sz-control-sm h-sz-control-sm rounded-pc-full bg-white items-center justify-center border border-background-border android:elevation-5"
            onPress={scrollToTop}
            activeOpacity={1}
          >
            <Icon name="ArrowUp" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
      )}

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
