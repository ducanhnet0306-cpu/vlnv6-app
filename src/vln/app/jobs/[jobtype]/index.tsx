import { FilterModal } from '@/components/filter/filter-modal';
import JobList from '@/components/listing/job-list';
import SearchFilterHeader from '@/components/ui/search-filter-header';
import { DEFAULT_CATEGORY_ID, DEFAULT_SUBCATEGORY_ID } from '@/constants/api';
import { useFilterStore } from '@/store/use-filter-store';
import {
  AppliedFilters,
  useFilterTags,
  useJobListingActions,
  useJobListingUrlSync,
  useListingMode,
} from '@/hooks/use-job-listing';
import { SearchFilterModal } from '@/components/filter/search-filter-modal';
import { Stack, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from '@/constants/colors';
import { Icon } from '@/components/ui/icon';

export type { AppliedFilters };

const LISTING_PARAMS = {
  category_id: DEFAULT_CATEGORY_ID,
  subcategory_id: DEFAULT_SUBCATEGORY_ID,
  q: '',
} as const;

export default function JobListingScreen() {
  const appliedFilters = useFilterStore((s) => s.appliedFilters) as AppliedFilters | null;
  const advancedFilterVisible = useFilterStore((s) => s.advancedFilterVisible);
  const basicFilterVisible = useFilterStore((s) => s.basicFilterVisible);

  const {
    sort, cityId, cityName, districtId, districtName, keyword, industryName, mode,
  } =
    useLocalSearchParams<{
      sort?: string;
      cityId?: string;
      cityName?: string;
      districtId?: string;
      districtName?: string;
      keyword?: string;
      industryName?: string;
      mode?: 'best' | 'suitable' | 'search';
    }>();

  // Đồng bộ URL params → filter store
  useJobListingUrlSync({ sort, cityId, cityName, districtId, districtName, keyword, industryName });

  // Trạng thái modal + tất cả các action handler
  const {
    openAdvancedFilter,
    openBasicFilter,
    handleBackHome,
  } = useJobListingActions();

  // Danh sách tag bộ lọc đang áp dụng và tổng số để hiển thị trên nút filter.
  const { tags: selectedFilterTags, count: filterCount } = useFilterTags(appliedFilters);

  // Header card sẽ hiển thị ở cả 2 mode, 
  const { listHeader, showCategoryGrid } = useListingMode(mode === 'search' ? undefined : mode);

  return (
    <>
      <StatusBar style="dark" backgroundColor="#ffffff" />
      <Stack.Screen options={{ headerShown: false }} />

      <SafeAreaView className="flex-1 bg-white" edges={['top']}>
        <View className="flex-1 gap-2">
          {/* Khu vực 1: Tìm kiếm, lọc, thẻ lọc */}
          <View className="bg-white overflow-hidden">
            {
              mode === 'suitable' ? (
                <View className="px-4 py-2">
                  <TouchableOpacity
                    style={{}}
                    hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                    onPress={handleBackHome}
                    activeOpacity={0.7}
                  >
                    <Icon
                      name="ChevronLeft"
                      size={24}
                      color={colors.darkest}
                      strokeWidth={2}
                    />
                  </TouchableOpacity>
                </View>
              ) : (
                <SearchFilterHeader
                  onBack={handleBackHome}
                  onPressAdvancedFilter={openAdvancedFilter}
                  onPressBasicFilter={openBasicFilter}
                  isListingPage={true}
                  filterCount={filterCount}
                />)
            }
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

        {advancedFilterVisible && <FilterModal />}
        {basicFilterVisible && <SearchFilterModal />}
      </SafeAreaView >
    </>
  );
}




