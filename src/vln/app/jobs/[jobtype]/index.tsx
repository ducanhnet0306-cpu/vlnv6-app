import { FilterModal } from '@/components/filter/filter-modal';
import FilterTagBar from '@/components/listing/filter-tag-bar';
import JobList from '@/components/listing/job-list';
import SearchFilterHeader from '@/components/ui/search-filter-header';
import { LocationFilterModal } from '@/components/listing/location-filter-modal';
import { DEFAULT_CATEGORY_ID, DEFAULT_SUBCATEGORY_ID } from '@/constants/api';
import { useFilterStore } from '@/store/use-filter-store';
import { Stack, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';
import {
  AppliedFilters,
  useFilterTags,
  useJobListingActions,
  useJobListingUrlSync,
  useListingMode,
} from '@/hooks/use-job-listing';
import { SearchFilterModal } from '@/components/filter/search-filter-modal';

export type { AppliedFilters };

const LISTING_PARAMS = {
  category_id: DEFAULT_CATEGORY_ID,
  subcategory_id: DEFAULT_SUBCATEGORY_ID,
} as const;

export default function JobListingScreen() {
  const { selectedLocation, appliedFilters } = useFilterStore(
    useShallow((state) => ({
      selectedLocation: state.selectedLocation,
      appliedFilters: state.appliedFilters as AppliedFilters | null,
    })),
  );

  const { sort, cityId, cityName, districtId, districtName, keyword, industryName, mode } =
    useLocalSearchParams<{
      sort?: string;
      cityId?: string;
      cityName?: string;
      districtId?: string;
      districtName?: string;
      keyword?: string;
      industryName?: string;
      mode?: 'best' | 'suitable';
    }>();

  // Đồng bộ URL params → filter store
  useJobListingUrlSync({ sort, cityId, cityName, districtId, districtName, keyword, industryName });

  // Trạng thái modal + tất cả các action handler
  const {
    advancedFilterModalVisible,
    basicFilterModalVisible,
    locationModalVisible,
    setAdvancedFilterModalVisible,
    setBasicFilterModalVisible,
    setLocationModalVisible,
    handleFilterApply,
    handleLocationApply,
    handleBackHome,
    removeFilter,
  } = useJobListingActions();

  // Danh sách tag bộ lọc đang áp dụng, dùng để hiển thị trên UI
  const selectedFilterTags = useFilterTags(appliedFilters);

  // Mở FilterModal khi người dùng nhấn vào một tag filter đã chọn
  const handleFilterTagPress = useCallback(
    (_type: string) => setAdvancedFilterModalVisible(true),
    [setAdvancedFilterModalVisible],
  );

  // Header card sẽ hiển thị ở cả 2 mode, 
  const { listHeader, showCategoryGrid } = useListingMode(mode);

  return (
    <>
      <StatusBar style="dark" backgroundColor="#ffffff" />
      <Stack.Screen options={{ headerShown: false }} />

      <SafeAreaView className="flex-1 bg-white" edges={['top']}>
        <View className="flex-1 gap-2">
          {/* Khu vực 1: Tìm kiếm, lọc, thẻ lọc */}
          <View className="bg-white overflow-hidden">
            <SearchFilterHeader
              onBack={handleBackHome}
              onPressAdvancedFilter={() => setAdvancedFilterModalVisible(true)}
              onPressBasicFilter={() => setBasicFilterModalVisible(true)}
              isListingPage={true}
              filterCount={selectedFilterTags.length === 8 ? 7 : selectedFilterTags.length}
            />
            <FilterTagBar
              tags={selectedFilterTags}
              onTagPress={handleFilterTagPress}
              onTagRemove={removeFilter}
            />
          </View>

          {/* Khu vực 2: Danh sách ngành nghề và danh sách việc scroll cùng nhau */}
          <View className="overflow-hidden flex-1 pt-3 bg-[#f1f5f9]">
            <JobList
              params={LISTING_PARAMS}
              listHeader={listHeader}
              showCategoryGrid={showCategoryGrid}
              mode={mode}
            />
          </View>
        </View>

        {/* Các modal filter */}
        <FilterModal
          visible={advancedFilterModalVisible}
          onClose={() => setAdvancedFilterModalVisible(false)}
          onApply={handleFilterApply}
        />

        <SearchFilterModal
          visible={basicFilterModalVisible}
          onClose={() => setBasicFilterModalVisible(false)}
          onApply={handleFilterApply}
        />
      </SafeAreaView>
    </>
  );
}




