import React from 'react';
import { ImageBackground, TouchableOpacity, TextInput } from 'react-native';
import { View, Text } from '@/components/ui/themed';
import { Icon } from '@/components/ui/icon';
import { useGetFilterValues } from '@/hooks/services/use-filter-service';
import colors from '@/constants/colors';
import { BannerSection } from '@/components/jobseeker/banner-section';
import { IndustryList } from './industry-list';

interface HomeHeaderProps {
  locationName: string;
  onOpenLocation: () => void;
}

export const HomeHeader: React.FC<HomeHeaderProps> = ({ locationName, onOpenLocation }) => {
  const { data: quickLinks } = useGetFilterValues();
  const industries = quickLinks || [];

  return (
    <View className="mb-5">
      <ImageBackground
        source={require('@/assets/images/bg-home-screens.png')}
        className="w-full pt-[64px] pb-6"
        resizeMode="cover"
      >
        <View className="px-4">
          <Text className="text-primary text-base font-bold mb-4 text-center">Việc tìm đúng người. Người tìm đúng việc</Text>
          <View className="bg-white rounded-lg flex-row items-center h-12 px-3 mb-4">
            <TextInput 
              placeholder="Nhập tên công việc, công ty..."
              placeholderTextColor="#999"
              className="flex-1 h-full text-sm text-black"
            />
            <View className="w-[1px] h-[60%] bg-gray-300 mx-2" />
            <TouchableOpacity className="flex-row items-center gap-1" onPress={onOpenLocation}>
              <Icon name="MapPin" size={16} color="#333" />
              <Text className="text-gray-700 text-sm font-medium">{locationName}</Text>
              <Icon name="ChevronDown" size={14} color="#666" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity className="bg-primary flex-row items-center justify-center py-3 rounded-lg mb-4 gap-2">
            <Icon name="Search" size={20} color={colors.white} />
            <Text className="text-white font-bold text-base">Tìm kiếm ngay</Text>
          </TouchableOpacity>

          <IndustryList industries={industries} />

        </View>

        <View className="mt-[10px]">
           <BannerSection />
        </View>
      </ImageBackground>
    </View>
  );
};
