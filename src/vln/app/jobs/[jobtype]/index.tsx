import { FilterModal } from '@/components/listing/filter-modal';
import HighlightCards from '@/components/listing/highlight-cards';
import JobList from '@/components/listing/job-list';
import { LocationFilterModal } from '@/components/listing/location-filter-modal';
import SearchHeader from '@/components/listing/search-header';
import { Icon } from '@/components/ui/icon';
import { DEFAULT_CATEGORY_ID, DEFAULT_SUBCATEGORY_ID } from '@/constants/api';
import colors from '@/constants/colors';
import { getSalaryDisplay } from '@/lib/utils/salary-format';
import { useFilterStore } from '@/store/use-filter-store';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';

export interface AppliedFilters {
  industry?: string;
  salary?: string;
  jobType?: string;
  educationLevel?: string[];
  experience?: string[];
}

// Hằng số params.
const LISTING_PARAMS = {
  category_id: DEFAULT_CATEGORY_ID,
  subcategory_id: DEFAULT_SUBCATEGORY_ID,
} as const;

export default function JobListingScreen() {
  const router = useRouter();

  // Chỉ dùng useShallow cho reactive state — actions là stable ref, lấy trực tiếp.
  const { selectedLocation, appliedFilters } = useFilterStore(
    useShallow((state) => ({
      selectedLocation: state.selectedLocation,
      appliedFilters: state.appliedFilters as AppliedFilters | null,
    })),
  );

  const {
    resetLocation,
    setAppliedFilters,
    removeFilter,
    setLocationSelection,
    setSortBy,
    setSearchKeyword,
    setSelectedIndustry,
    resetFilters,
  } = useFilterStore.getState();

  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [locationModalVisible, setLocationModalVisible] = useState(false);

  const { sort, cityId, cityName, districtId, districtName, keyword, industryName, mode } = useLocalSearchParams<{
    sort?: string;
    cityId?: string;
    cityName?: string;
    districtId?: string;
    districtName?: string;
    keyword?: string;
    industryName?: string;
    mode?: 'best' | 'suitable';
  }>();

  // Ref xử lý trùng khi industryName từ URL params thay đổi.
  const processedIndustryRef = useRef<string | null>(null);

  // Đồng bộ industryName từ URL params vào filter store (chỉ xử lý khi giá trị thực sự thay đổi)
  useEffect(() => {
    if (industryName && industryName !== processedIndustryRef.current) {
      processedIndustryRef.current = industryName;
      const currentAppliedFilters = useFilterStore.getState().appliedFilters;
      setSelectedIndustry(industryName);
      setAppliedFilters({
        ...(currentAppliedFilters ?? {}),
        industry: industryName,
      });
    }
  }, [industryName, setSelectedIndustry, setAppliedFilters]);

  // Đồng bộ tham số sắp xếp từ URL params: 'latest' → '1', 'default' → '0' 
  useEffect(() => {
    if (!sort) return;
    if (sort === 'latest') {
      setSortBy('1');
      return;
    }
    if (sort === 'default') {
      setSortBy('0');
      return;
    }
    setSortBy(sort);
  }, [setSortBy, sort]);

  // Đồng bộ thông tin địa điểm (tỉnh/thành, quận/huyện) từ URL params vào store 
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

  // Đồng bộ từ khóa tìm kiếm từ URL params vào store
  useEffect(() => {
    if (typeof keyword === 'string' && keyword.trim()) {
      setSearchKeyword(keyword);
    }
  }, [keyword, setSearchKeyword]);

  // Xử lý tìm kiếm khi người dùng nhập từ khóa trên thanh SearchHeader 
  const handleSearch = useCallback((searchText: string) => {
    setSearchKeyword(searchText);
  }, [setSearchKeyword]);

  // Xử lý khi người dùng xác nhận áp dụng bộ lọc từ FilterModal 
  const handleFilterApply = useCallback((filters: AppliedFilters) => {
    setAppliedFilters(filters);
  }, [setAppliedFilters]);

  // Xử lý khi người dùng xác nhận chọn địa điểm từ LocationFilterModal.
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

  // Tạo danh sách tag hiển thị các bộ lọc đang áp dụng (ngành, lương, loại hình, học vấn, kinh nghiệm).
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

  // Mở FilterModal khi người dùng nhấn vào một tag filter đã chọn 
  const handleFilterTagPress = useCallback((_type: string) => {
    setFilterModalVisible(true);
  }, [setFilterModalVisible]);

  // Số lượng bộ lọc đang áp dụng — hiển thị badge trên nút "Lọc" 
  const filterCount = useMemo(() => selectedFilterTags.length, [selectedFilterTags]);

  // Quay về trang chủ, đồng thời reset toàn bộ bộ lọc và địa điểm 
  const handleBackHome = useCallback(() => {
    resetLocation();
    resetFilters();
    router.replace('/');
  }, [resetLocation, resetFilters, router]);

  // Đóng FilterModal 
  const handleCloseFilter = useCallback(() => setFilterModalVisible(false), []);
  // Đóng LocationFilterModal 
  const handleCloseLocation = useCallback(() => setLocationModalVisible(false), []);

  // Cleanup reset ref khi component unmount tránh memory leak
  useEffect(() => {
    return () => {
      processedIndustryRef.current = null;
    };
  }, []);

  // Header card hiển thị theo mode (best / suitable)
  const listHeader = useMemo(() => {
    if (mode === 'best') return (
      <View style={{ backgroundColor: '#f1f5f9' }}>
        <HighlightCards
          variant="best"
          title="Việc làm tốt nhất"
          description="Những công việc nổi bật với phúc lợi tốt và môi trường chuyên nghiệp."
          bullets={["Phúc lợi tốt", "Môi trường chuyên nghiệp", "Cơ hội ổn định"]}
        />
      </View>
    );
    if (mode === 'suitable') return (
      <View style={{ backgroundColor: '#f1f5f9' }}>
        <HighlightCards
          variant="suitable"
          title="Việc làm phù hợp"
          description="Những công việc phù hợp nhất với kỹ năng và kinh nghiệm của bạn."
          bullets={["Cập nhật mỗi ngày", "Dành cho bạn", "Việc hot mỗi ngày"]}
        />
      </View>
    );
    return undefined;
  }, [mode]);

  // Ẩn lưới ngành nghề khi đang ở mode best/suitable
  const showCategoryGrid = mode !== 'best' && mode !== 'suitable';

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
          onClose={handleCloseFilter}
          onApply={handleFilterApply}
        />

        <LocationFilterModal
          visible={locationModalVisible}
          onClose={handleCloseLocation}
          onApply={handleLocationApply}
        />
      </SafeAreaView>
    </>
  );
}




