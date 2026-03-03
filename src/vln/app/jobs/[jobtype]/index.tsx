import React, { useEffect, useRef, useCallback, useMemo, useState } from 'react';
import { View, TouchableOpacity, Text, ScrollView } from 'react-native';
import JobList from '@/components/listing/job-list';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { SearchHeader } from '@/components/listing/search-header';
import { FilterModal } from '@/components/listing/filter-modal';
import { LocationFilterModal } from '@/components/listing/location-filter-modal';
import { Icon } from '@/components/ui/icon';
import colors from '@/constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFilterStore } from '@/store/use-filter-store';
import { getSalaryDisplay } from '@/lib/utils/salary-format';
import { DEFAULT_CATEGORY_ID, DEFAULT_SUBCATEGORY_ID } from '@/constants/api';
import { useShallow } from 'zustand/react/shallow';

export default function JobListingScreen() {
  const router = useRouter();
  const {
    selectedLocation,
    appliedFilters,
    filterModalVisible,
    locationModalVisible,
    resetLocation,
    setAppliedFilters,
    setFilterModalVisible,
    setLocationModalVisible,
    removeFilter,
    setLocationSelection,
    setSortBy,
    setSearchKeyword,
    setSelectedIndustry,
    resetFilters,
  } = useFilterStore(useShallow((state) => ({
    selectedLocation: state.selectedLocation,
    appliedFilters: state.appliedFilters,
    filterModalVisible: state.filterModalVisible,
    locationModalVisible: state.locationModalVisible,
    resetLocation: state.resetLocation,
    setAppliedFilters: state.setAppliedFilters,
    setFilterModalVisible: state.setFilterModalVisible,
    setLocationModalVisible: state.setLocationModalVisible,
    removeFilter: state.removeFilter,
    setLocationSelection: state.setLocationSelection,
    setSortBy: state.setSortBy,
    setSearchKeyword: state.setSearchKeyword,
    setSelectedIndustry: state.setSelectedIndustry,
    resetFilters: state.resetFilters,
  })));

  const [salaryModalVisible, setSalaryModalVisible] = useState(false);
  const [industryModalVisible, setIndustryModalVisible] = useState(false);
  const [jobTypeModalVisible, setJobTypeModalVisible] = useState(false);

  const listingParams = useMemo(() => ({
    category_id: DEFAULT_CATEGORY_ID,
    subcategory_id: DEFAULT_SUBCATEGORY_ID,
  }), []);

  const { sort, cityId, cityName, districtId, districtName, keyword, industryName } = useLocalSearchParams<{
    sort?: string;
    cityId?: string;
    cityName?: string;
    districtId?: string;
    districtName?: string;
    keyword?: string;
    industryName?: string;
  }>();

  const processedIndustryRef = useRef<string | null>(null);

  useEffect(() => {
    if (industryName && industryName !== processedIndustryRef.current) {
      processedIndustryRef.current = industryName;
      const currentAppliedFilters = useFilterStore.getState().appliedFilters;
      setSelectedIndustry(industryName);
      setAppliedFilters({
        ...(currentAppliedFilters ?? {}),
        industry: industryName
      });
    }
  }, [industryName]);

  useEffect(() => {
    if (sort === 'latest') {
      setSortBy('1');
      return;
    }
    if (sort === 'default') {
      setSortBy('0');
    }
  }, [setSortBy, sort]);

  useEffect(() => {
    if (cityId || districtId || cityName || districtName) {
      setLocationSelection({
        provinceName: cityName ?? null,
        provinceId: cityId ? Number(cityId) : null,
        districtName: districtName ?? null,
        districtId: districtId ? Number(districtId) : null,
      });
    }
  }, [cityId, cityName, districtId, districtName, setLocationSelection]);

  useEffect(() => {
    if (typeof keyword === 'string' && keyword.trim()) {
      setSearchKeyword(keyword);
    }
  }, [keyword, setSearchKeyword]);

  const handleSearch = useCallback((keyword: string) => {
    setSearchKeyword(keyword);
  }, [setSearchKeyword]);

  const handleFilterApply = useCallback((filters: any) => {
    setAppliedFilters(filters);
  }, [setAppliedFilters]);

  const handleLocationApply = useCallback((location: {
    provinceName?: string;
    provinceId?: number | null;
    districtName?: string | null;
    districtId?: number | null;
  }) => {
    if (!location.provinceName && !location.districtName) {
      resetLocation();
      return;
    }

    setLocationSelection({
      provinceName: location.provinceName,
      provinceId: location.provinceId ?? null,
      districtName: location.districtName ?? null,
      districtId: location.districtId ?? null,
    });
  }, [resetLocation, setLocationSelection]);

  // Hàm tạo danh sách filter được chọn
  const selectedFilterTags = useMemo(() => {
    const af = appliedFilters;
    if (!af) return [];
    const tags: { label: string; type: string }[] = [];
    if (af.industry && af.industry !== 'Tất cả') tags.push({ label: af.industry, type: 'industry' });
    if (af.salary && af.salary !== 'Tất cả') tags.push({ label: getSalaryDisplay(af.salary, af.salary), type: 'salary' });
    if (af.jobType && af.jobType !== 'Tất cả') tags.push({ label: af.jobType, type: 'jobType' });
    if (af.educationLevel && af.educationLevel.length > 0) af.educationLevel.forEach((it: string) => tags.push({ label: it, type: 'education' }));
    if (af.experience && af.experience.length > 0) af.experience.forEach((it: string) => tags.push({ label: it, type: 'experience' }));
    return tags;
  }, [appliedFilters]);

  // Hàm xử lý click vào tag filter để mở modal
  const handleFilterTagPress = useCallback((type: string) => {
    if (type === 'salary') setSalaryModalVisible(true);
    else if (type === 'industry') setIndustryModalVisible(true);
    else if (type === 'jobType') setJobTypeModalVisible(true);
  }, [setSalaryModalVisible, setIndustryModalVisible, setJobTypeModalVisible]);

  // Hàm đếm số lượng bộ lọc đã chọn
  const filterCount = useMemo(() => selectedFilterTags.length, [selectedFilterTags]);

  const handleBackHome = useCallback(() => {
    resetLocation();
    resetFilters();
    router.replace('/');
  }, [resetLocation, resetFilters, router]);

  // Cleanup khi component unmount
  useEffect(() => {
    return () => {
      setFilterModalVisible(false);
      setLocationModalVisible(false);
      setSalaryModalVisible(false);
      setIndustryModalVisible(false);
      setJobTypeModalVisible(false);
      processedIndustryRef.current = null;
    };
  }, [setFilterModalVisible, setLocationModalVisible, setSalaryModalVisible, setIndustryModalVisible, setJobTypeModalVisible]);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <SafeAreaView className="flex-1" edges={['top']}>
        <View className="flex-1 gap-3">
          {/* Khu vực 1: Tìm kiếm, lọc, thẻ lọc */}
          <View className="py-3 gap-3 bg-white overflow-hidden">
            {/* Thanh tìm kiếm */}
            <View className="px-4 flex-row items-center gap-2">
              <TouchableOpacity
                className="w-9 h-9 items-center justify-center"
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
                  className={`flex-row items-center gap-1 px-3 py-2 rounded-lg border ${filterCount > 0
                    ? 'bg-background-tint border-primary'
                    : 'bg-white border-background-border'
                    }`}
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
                className="flex-row items-center gap-1 px-3 py-2 rounded-lg border border-background-border bg-white self-stretch"
                onPress={() => setLocationModalVisible(true)}
              >
                <Icon name="MapPin" size={16} color={colors.text.main} />
                <Text className="text-sm text-text-main" numberOfLines={1}>
                  Địa điểm: <Text className="font-semibold">{selectedLocation}</Text>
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
                        className="flex-row items-center px-3 py-1 bg-background-gray rounded-full border border-background-border"
                      >
                        <TouchableOpacity
                          onPress={() => handleFilterTagPress(filter.type)}
                          className="flex-1"
                        >
                          <Text className="text-xs text-text-main">{filter.label}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => removeFilter(filter.type, filter.label)}
                          className="ml-2 w-5 h-5 bg-red-500 rounded-full items-center justify-center"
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

          {/* Khu vực 2: Sắp xếp và danh sách việc */}
          <View className=" bg-white overflow-hidden flex-1">
            {/* Danh sách việc làm */}
            <JobList params={listingParams} />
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
