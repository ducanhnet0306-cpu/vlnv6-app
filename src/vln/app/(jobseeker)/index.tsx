import React, { useRef, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { Stack } from 'expo-router';
import { HomeHeader } from '@/components/jobseeker/home-header';
import { LatestJobs } from '@/components/jobseeker/latest-jobs';
import { StickyHeader } from '@/components/jobseeker/sticky-header';
import { LocationModal } from '@/components/jobseeker/location-modal';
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
    
    // Show sticky header when scrolled past the original search bar (approx 60px)
    if (scrollY > 60 && !showStickyHeader) {
      setShowStickyHeader(true);
    } else if (scrollY <= 60 && showStickyHeader) {
      setShowStickyHeader(false);
    }

    // Show scroll to top button when scrolled deep (e.g. 500px)
    if (scrollY > 500 && !showScrollToTop) {
      setShowScrollToTop(true);
    } else if (scrollY <= 500 && showScrollToTop) {
      setShowScrollToTop(false);
    }
  };

  const scrollToTop = () => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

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

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="light" />
      
      <StickyHeader 
        visible={showStickyHeader} 
        locationName={locationName}
        onOpenLocation={openLocationModal}
      />

      <ScrollView 
        ref={scrollViewRef}
        style={styles.container} 
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        <HomeHeader 
          // Pass location props down to keep sync
          locationName={locationName}
          onOpenLocation={openLocationModal}
        />
        <LatestJobs />
      </ScrollView>

      {showScrollToTop && (
        <TouchableOpacity 
          style={styles.scrollToTopButton} 
          onPress={scrollToTop}
          activeOpacity={0.8}
        >
          <Icon name="ArrowUp" size={20} color={colors.primary} />
        </TouchableOpacity>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  scrollToTopButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 37,
    height: 37,
    borderRadius: 32,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: "#00537D",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 1000,
  },
  scrollToTopText: {
    color: '#333',
    fontSize: 14,
    fontWeight: '500',
  }
});
