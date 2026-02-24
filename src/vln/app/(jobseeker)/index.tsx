import React, { useRef, useState, useEffect } from 'react';
import { ScrollView, TouchableOpacity, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { HomeHeader } from '@/components/home/home-header';
import { LatestJobs } from '@/components/home/latest-jobs';
import { StickyHeader } from '@/components/home/sticky-header';
import { LocationModal } from '@/components/home/location-modal';
import { View, Text } from '@/components/ui/themed';
import { Icon } from '@/components/ui/icon';
import { StatusBar } from 'expo-status-bar';
import { useGetCitiesConfig } from '@/hooks/services/use-filter-service';
import { CityDto } from '@/types/location-dto';
import colors from '@/constants/colors';

export default function JobSeekerHomeScreen() {
  const scrollViewRef = useRef<ScrollView>(null);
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

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const scrollY = event.nativeEvent.contentOffset.y;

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
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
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
  const openLocationModal = () => {
    if (lastLocationStep === 'district' && selectedCity) {
      setActiveCity(selectedCity);
    } else {
      setActiveCity(null);
    }
    setIsLocationOpen(true);
  };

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

  const handleSearch = () => {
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
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="light" />

      <StickyHeader
        visible={showStickyHeader && !forceHideStickyHeader}
        locationName={locationName}
        onOpenLocation={openLocationModal}
      />

      <ScrollView
        ref={scrollViewRef}
        className="flex-1 bg-[#F5F7FA]"
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        <View
          onLayout={(event) => {
            const { y, height } = event.nativeEvent.layout;
            headerTopYRef.current = y;
            setHeaderThreshold(Math.max(0, y + height - 8));
          }}
        >
          <HomeHeader
            // Pass location props down to keep sync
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
        <LatestJobs
          onScrollTopAnchorLayout={(event) => {
            const { y } = event.nativeEvent.layout;
            setScrollTopThreshold(Math.max(0, y - 8));
          }}
        />
      </ScrollView>

      {showScrollToTop && (
        <View className="absolute bottom-5 right-5 flex-row items-center gap-1 z-[1000]">
          {showScrollToTopHint && (
            <View className="bg-[rgba(0,0,0,0.5)] px-3 py-1.5 rounded-full">
              <Text className="text-white text-xs">Nhấn để quay về tin đầu tiên</Text>
            </View>
          )}
          <TouchableOpacity
            className="w-[36px] h-[36px] rounded-full bg-white items-center justify-center border border-[#E6E8EC] android:elevation-5"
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
