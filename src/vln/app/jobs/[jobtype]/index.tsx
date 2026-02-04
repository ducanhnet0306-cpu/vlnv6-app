import React, { useState } from 'react';
import { View, TouchableOpacity, Text, ScrollView } from 'react-native';
import JobList from '@/components/listing/job-list';
import { Stack } from 'expo-router';
import { SearchHeader } from '@/components/listing/search-header';
import { FilterModal } from '@/components/listing/filter-modal';
import { LocationFilterModal } from '@/components/listing/location-filter-modal';
import { SeoTags } from '@/components/listing/seo-tags';
import { Icon } from '@/components/ui/icon';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function JobListingScreen() {
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [locationModalVisible, setLocationModalVisible] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<string>('Toàn quốc');

  const params = {
    category_id: 2,
    sub_category_id: 3
  };

  const handleSearch = (keyword: string) => {
    console.log('Search:', keyword);
    // TODO: Implement search functionality
  };

  const handleFilterApply = (filters: any) => {
    console.log('Filters applied:', filters);
    // TODO: Implement filter functionality
  };

  const handleLocationApply = (location: { province?: string; district?: string }) => {
    console.log('Location applied:', location);
    if (location.district) {
      setSelectedLocation(location.district);
    } else if (location.province) {
      setSelectedLocation(location.province);
    }
    // TODO: Implement location filter functionality
  };

  const handleTagPress = (tag: any) => {
    console.log('Tag pressed:', tag);
    // TODO: Navigate or filter by tag
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      
      <SafeAreaView className="flex-1 bg-[#f5f5f5]" edges={['top']}>
        {/* Search Header */}
        <SearchHeader onSearch={handleSearch} />

        {/* Filter Buttons */}
        <View className="bg-white px-4 py-2 flex-row gap-2">
          <TouchableOpacity
            className="flex-row items-center gap-1 px-3 py-2 rounded-lg border border-[#e3e3e5] bg-white"
            onPress={() => setFilterModalVisible(true)}
          >
            <Icon name="Filter" size={16} color="#212325" />
            <Text className="text-[14px] text-[#212325]">Lọc</Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="flex-row items-center gap-1 px-3 py-2 rounded-lg border border-[#e3e3e5] bg-white"
            onPress={() => setLocationModalVisible(true)}
          >
            <Icon name="MapPin" size={16} color="#212325" />
            <Text className="text-[14px] text-[#212325]">
              Địa điểm: <Text className="font-semibold">{selectedLocation}</Text>
            </Text>
            <Icon name="ChevronDown" size={14} color="#212325" />
          </TouchableOpacity>
        </View>

        {/* SEO Tags */}
        <SeoTags onTagPress={handleTagPress} />

        {/* Job List */}
        <JobList params={params} />

        {/* Modals */}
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
