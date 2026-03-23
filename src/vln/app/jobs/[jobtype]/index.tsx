import { FilterModal } from '@/components/listing/filter-modal';
import JobList from '@/components/listing/job-list';
import { LocationFilterModal } from '@/components/listing/location-filter-modal';
import SearchHeader from '@/components/listing/search-header';
import { Icon } from '@/components/ui/icon';
import { DEFAULT_CATEGORY_ID, DEFAULT_SUBCATEGORY_ID } from '@/constants/api';
import colors from '@/constants/colors';
import { useFilterStore } from '@/store/use-filter-store';
import { Stack, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';
import {
  AppliedFilters,
  useFilterTags,
  useJobListingActions,
  useJobListingUrlSync,
  useListingMode,
} from '@/hooks/use-job-listing';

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
    filterModalVisible,
    locationModalVisible,
    setFilterModalVisible,
    setLocationModalVisible,
    handleSearch,
    handleFilterApply,
    handleLocationApply,
    handleBackHome,
    removeFilter,
  } = useJobListingActions();

  // Danh sách tag bộ lọc đang áp dụng, dùng để hiển thị trên UI và tính số lượng filter đã chọn
  const selectedFilterTags = useFilterTags(appliedFilters);
  const filterCount = selectedFilterTags.length;

  // Mở FilterModal khi người dùng nhấn vào một tag filter đã chọn
  const handleFilterTagPress = useCallback(
    (_type: string) => setFilterModalVisible(true),
    [setFilterModalVisible],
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
          <View className="pt-3 pb-2 gap-2 bg-white overflow-hidden">
            <View className="px-4 flex-row items-center gap-2">
              <TouchableOpacity
                className="w-10 h-10 items-center justify-center"
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                onPress={handleBackHome}
              >
                <Icon name="ChevronLeft" size={22} color={colors.darkest} strokeWidth={2.5} />
              </TouchableOpacity>
              <View className="flex-1">
                <SearchHeader onSearch={handleSearch} />
              </View>
            </View>

            {/* Nút lọc và địa điểm */}
            <View className="px-4 flex-row items-center gap-2">
              <View className="relative">
                <TouchableOpacity
                  className={`flex-row items-center gap-1 px-3 py-2.5 rounded-lg border ${filterCount > 0
                    ? 'bg-background-tint border-primary'
                    : 'bg-white border-background-border'
                    }`}
                  hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
                  onPress={() => setFilterModalVisible(true)}
                >
                  <Icon name="Filter" size={16} color={filterCount > 0 ? colors.primary : colors.text.main} />
                  <Text className={`text-sm ${filterCount > 0 ? 'text-primary' : 'text-text-main'
                    }`}>Lọc</Text>
                </TouchableOpacity>
                {filterCount > 0 && (
                  <View className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full items-center justify-center">
                    <Text className="text-white text-[11px] font-bold">{filterCount}</Text>
                  </View>
                )}
              </View>
              <View className="w-[1px] h-4 bg-background-border" />
              <TouchableOpacity
                className="flex-row items-center gap-1 px-3 py-2.5 rounded-lg border border-background-border bg-white self-stretch"
                hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
                onPress={() => setLocationModalVisible(true)}
              >
                <Text className="text-sm text-text-main" numberOfLines={1}>
                  <Text className="font-normal">{selectedLocation}</Text>
                </Text>
                <Icon name="ChevronDown" size={14} color={colors.text.main} />
              </TouchableOpacity>
            </View>

            {/* Hiển thị bộ lọc đã chọn */}
            {selectedFilterTags.length > 0 && (
              <View className="px-4">
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View className="flex-row gap-2">
                    {selectedFilterTags.map((filter, index) => (
                      <View
                        key={`${filter.type}-${index}`}
                        className="flex-row items-center px-3 py-2 bg-background-gray rounded-full border border-background-border"
                      >
                        <TouchableOpacity
                          onPress={() => handleFilterTagPress(filter.type)}
                          hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
                          className="flex-1"
                        >
                          <Text className="text-xs text-text-main">{filter.label}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => removeFilter(filter.type, filter.label)}
                          hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                          className="ml-2 w-6 h-6 bg-red-500 rounded-full items-center justify-center"
                        >
                          <Icon name="X" size={12} color="white" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                </ScrollView>
              </View>
            )}
          </View>

          {/* Khu vực 2 + 3: Danh sách ngành nghề và danh sách việc scroll cùng nhau */}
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
          visible={filterModalVisible}
          onClose={() => setFilterModalVisible(false)}
          onApply={handleFilterApply}
        />

        <LocationFilterModal
          visible={locationModalVisible}
          onClose={() => setLocationModalVisible(false)}
          onApply={handleLocationApply}
        />
      </SafeAreaView>
    </>
  );
}




