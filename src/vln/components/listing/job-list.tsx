import React, { useMemo } from 'react';
import { Pressable, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Text, View } from '@/components/ui/themed';
import { Link, useRouter } from 'expo-router';
import { GetJobsParams } from '@/services/job-service';
import { useGetEnterpriseJobs, useGetJobs, useGetLatestJobs, useGetTopAdsJobs } from '@/hooks/services/use-job-service';
import { useGetJobFilterConfig, useGetJobFilters } from '@/hooks/services/use-fillter-service';
import { useJobStore } from '@/store/use-job-store';
import { useFilterStore } from '@/store/use-filter-store';
import { useCommonStore } from '@/store/use-comon-store';
import { CardProductType, JobItem, JobListItemDto } from '@/types/job-dto';
import CardProduct from './card-product';
import { sampleProducts } from '@/lib/data/mock-data';
import { Icon } from '../ui/icon';
import { FILTER_ID_SORT } from '@/constants/filter';
import { SITE_ID, TOP_ADS_CATEGORY_ID } from '@/constants/api';
import { useGetLocations } from '@/hooks/services/use-location-service';
import { buildJobTypeNameMap, mapJobItemToCardProduct } from '@/lib/utils/job-list';

interface SortDropdownProps {
  value: string;
  onChange: (value: string) => void;
}

const SortDropdown: React.FC<SortDropdownProps> = ({ value, onChange }) => {
  const { sortDropdownOpen, setSortDropdownOpen } = useCommonStore();
  const { data: filterConfigData } = useGetJobFilterConfig();

  const configRoot = (filterConfigData as any)?.filters
    ? (filterConfigData as any)
    : (filterConfigData as any)?.data?.filters
      ? (filterConfigData as any).data
      : null;

  const filterMap = configRoot?.filters && typeof configRoot.filters === 'object' ? configRoot.filters : {};
  const sortConfig = filterMap[FILTER_ID_SORT.toString()] || filterMap[FILTER_ID_SORT] || null;
  const sortItems = Array.isArray(sortConfig?.items) ? sortConfig.items : [];

  const options: { value: string; label: string }[] = sortItems.map((item: { id?: number; name?: string }) => ({
    value: item?.id !== undefined ? item.id.toString() : '',
    label: item?.name || ''
  })).filter((item: { value: string; label: string }) => item.value && item.label);

  const selectedLabel = options.find(opt => opt.value === value)?.label || options[0]?.label || 'Sắp xếp';

  return (
    <View className="relative">
      <TouchableOpacity
        className="flex-row items-center gap-1 py-2"
        onPress={() => setSortDropdownOpen(!sortDropdownOpen)}
      >
        <Text className="text-[14px] text-[#212325]">
          Sắp xếp theo: <Text className="font-semibold">{selectedLabel}</Text>
        </Text>
        <Icon name={sortDropdownOpen ? "ChevronUp" : "ChevronDown"} size={16} color="#212325" />
      </TouchableOpacity>

      {sortDropdownOpen && (
        <>
          <Pressable
            className="absolute inset-0 w-screen h-screen"
            style={{ top: -1000, left: -1000, width: 10000, height: 10000 }}
            onPress={() => setSortDropdownOpen(false)}
          />
          <View className="absolute top-full right-0 mt-1 bg-white rounded-lg border border-[#e3e3e5] shadow-lg z-50 min-w-[180px]">
            {options.map((option) => (
              <TouchableOpacity
                key={option.value}
                className={`px-4 py-3 ${option.value === value ? 'bg-[#f5f5f5]' : ''}`}
                onPress={() => {
                  onChange(option.value);
                  setSortDropdownOpen(false);
                }}
              >
                <Text className={`text-[14px] ${option.value === value ? 'text-[#084ab9] font-semibold' : 'text-[#212325]'
                  }`}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}
    </View>
  );
};

export default function JobList({ params }: { params: GetJobsParams }) {
  const router = useRouter();
  const {
    sortBy,
    setSortBy,
    buildJobListParams,
    appliedFilters,
    salaryMinInput,
    salaryMaxInput,
    selectedProvince,
    selectedDistrict,
    selectedLocation,
    selectedCityId,
    selectedDistrictId,
  } = useFilterStore();

  const isDefault = sortBy === '0';
  const isLatest = sortBy === '1';
  const isEnterprise = sortBy === '4';
  const isTopAds = sortBy === '5';
  const isSalaryDesc = sortBy === '6';

  const { data: filterConfigData } = useGetJobFilterConfig();
  const { data: filtersData } = useGetJobFilters();
  const { data: locationsData } = useGetLocations();
  const { filterParams, hasFilterParams } = buildJobListParams(
    params,
    filterConfigData,
    filtersData,
    locationsData,
    {
      appliedFilters,
      salaryMinInput,
      salaryMaxInput,
      selectedProvince,
      selectedDistrict,
      selectedLocation,
      selectedCityId,
      selectedDistrictId,
    }
  );

  const shouldUseFilteredListing = hasFilterParams && isDefault;

  const { data: jobs, isLoading } = useGetJobs(filterParams);
  const latestParams = hasFilterParams ? { ...filterParams, limit: 9, offset: 0 } : { limit: 9, offset: 0 };
  const enterpriseParams = hasFilterParams ? { ...filterParams, limit: 9, offset: 0 } : { limit: 9, offset: 0 };
  const { data: latestJobs, isLoading: isLatestLoading } = useGetLatestJobs(latestParams, isLatest);
  const { data: enterpriseJobs, isLoading: isEnterpriseLoading } = useGetEnterpriseJobs(enterpriseParams, isEnterprise);
  const { data: topAdsJobs, isLoading: isTopAdsLoading } = useGetTopAdsJobs(
    { site_id: SITE_ID, category_id: TOP_ADS_CATEGORY_ID, limit: 6, offset: 0, page_type: 'home' },
    isTopAds
  );
  const { setJobs } = useJobStore();

  const jobTypeNameById = useMemo(() => buildJobTypeNameMap(filtersData), [filtersData]);

  const activeData = shouldUseFilteredListing
    ? jobs
    : isLatest
      ? latestJobs
      : isEnterprise
        ? enterpriseJobs
        : isTopAds
          ? topAdsJobs
          : jobs;
  const isActiveLoading = isDefault && !hasFilterParams
    ? false
    : shouldUseFilteredListing
      ? isLoading
      : isLatest
        ? isLatestLoading
        : isEnterprise
          ? isEnterpriseLoading
          : isTopAds
            ? isTopAdsLoading
            : isLoading;
  const activeItems = (activeData as { items?: Array<JobItem | JobListItemDto> } | null)?.items || [];

  const filteredItems = activeItems.filter((item) => {
    if (filterParams.city_id && 'city_id' in item && item.city_id !== filterParams.city_id) return false;
    if (filterParams.district_id && 'district_id' in item && item.district_id !== filterParams.district_id) return false;
    if (filterParams.job_type && 'job_types' in item && !item.job_types?.includes(filterParams.job_type)) return false;
    if (filterParams.contract_type && 'contract_type' in item && (item as any).contract_type !== filterParams.contract_type) return false;
    if (filterParams.education && 'education' in item && (item as any).education?.toString() !== filterParams.education) return false;
    if (filterParams.experience && 'experience' in item && (item as any).experience?.toString() !== filterParams.experience) return false;
    if ((filterParams.salary_from || filterParams.salary_to) && 'price' in item) {
      const price = item.price || 0;
      if (filterParams.salary_from && price < filterParams.salary_from) return false;
      if (filterParams.salary_to && price > filterParams.salary_to) return false;
    }
    return true;
  });


  const goDetail = (job: CardProductType, index: number) => {
    setJobs(filteredItems);
    const paths = job.url.split('/');
    router.push({
      pathname: '/jobs/[jobtype]/[detail]',
      params: { jobtype: paths[1], detail: paths[2], id: job.id, offset: index }
    });
  }

  if (isActiveLoading) return <View><Text>Loading...</Text></View>;

  return (
    <View className="flex-1 bg-white">

      {/* Job Cards List */}
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <View className=" bg-white flex-row items-center justify-end">
          <SortDropdown value={sortBy} onChange={setSortBy} />
        </View>

        {hasFilterParams && filteredItems.length === 0 ? (
          <View className="py-12 items-center">
            <View className="w-full rounded-[16px] border border-[#e3e3e5] bg-[#f9fafb] p-[16px] items-center">
              <View className="w-[56px] h-[56px] rounded-full bg-white border border-[#e3e3e5] items-center justify-center">
                <Icon name="Search" size={24} color="#084ab9" />
              </View>
              <Text className="mt-[12px] text-[16px] font-bold text-[#212325]">Không có kết quả phù hợp</Text>
              <Text className="mt-[4px] text-[13px] text-[#64646d] text-center">
                Vui lòng thay đổi bộ lọc hoặc mở rộng tiêu chí tìm kiếm.
              </Text>
            </View>
          </View>
        ) : isDefault && !hasFilterParams
          ? [...sampleProducts]
            .sort((a, b) => (isSalaryDesc ? (b.price || 0) - (a.price || 0) : 0))
            .map((item, index) => {
              const cardItem = mapJobItemToCardProduct(item, jobTypeNameById);
              return (
                <CardProduct
                  key={item.id}
                  item={cardItem}
                  onApply={() => goDetail(cardItem, index)}
                />
              );
            })
          : [...filteredItems]
            .sort((a, b) => {
              if (!isSalaryDesc) return 0;
              const aPrice = 'price' in a ? a.price || 0 : 0;
              const bPrice = 'price' in b ? b.price || 0 : 0;
              return bPrice - aPrice;
            })
            .map((item, index) => {
              const cardItem = mapJobItemToCardProduct(item, jobTypeNameById);
              return (
                <CardProduct
                  key={item.id}
                  item={cardItem}
                  onApply={() => goDetail(cardItem, index)}
                />
              );
            })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
    paddingBottom: 20,
  },
});
