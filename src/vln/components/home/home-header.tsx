import React, { useMemo } from 'react';
import { ImageBackground, TouchableOpacity, TextInput, StyleSheet, LayoutChangeEvent } from 'react-native';
import { View, Text } from '@/components/ui/themed';
import { Icon } from '@/components/ui/icon';
import { useGetFilterValues } from '@/hooks/services/use-filter-service';
import { BannerSection } from '@/components/home/banner-section';
import { IndustryList } from './industry-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '@/constants/colors';

interface HomeHeaderProps {
  locationName: string;
  onOpenLocation: () => void;
  keyword: string;
  onKeywordChange: (value: string) => void;
  onSearch: () => void;
  onIndustryHeaderLayout?: (event: LayoutChangeEvent) => void;
  onSearchButtonLayout?: (event: LayoutChangeEvent) => void;
}

export const HomeHeader: React.FC<HomeHeaderProps> = ({ locationName, onOpenLocation, keyword, onKeywordChange, onSearch, onIndustryHeaderLayout, onSearchButtonLayout }) => {
  const { data: quickLinks } = useGetFilterValues();
  const industries = quickLinks || [];
  const insets = useSafeAreaInsets();

  const dynamicStyles = useMemo(() => StyleSheet.create({
    container: {
      paddingTop: insets.top + 10,
    }
  }), [insets.top]);

  return (
    <View>
      <ImageBackground
        source={require('@/assets/images/bg-home-screens.png')}
        className="w-full px-lg pb-2xl flex-col items-center gap-lg"
        style={dynamicStyles.container}
        resizeMode="cover"
      >
        <Text className="text-primary text-base font-bold text-center">Việc tìm đúng người. Người tìm đúng việc</Text>
        
        <View className="bg-white rounded-sz-sm flex-row items-center h-sz-control-md px-3 w-full">
          <TextInput 
            placeholder="Nhập tên công việc, công ty..."
            placeholderTextColor={colors.cement}
            className="flex-1 h-full text-sm text-text-dark"
            value={keyword}
            onChangeText={onKeywordChange}
            returnKeyType="search"
            onSubmitEditing={onSearch}
          />
          <View className="w-px h-[60%] bg-background-dividerDark mx-md" />
          <TouchableOpacity className="flex-row items-center gap-1" onPress={onOpenLocation}>
            <Icon name="MapPin" size={16} color={colors.darker} />
            <Text className="text-text-dark text-sm font-medium">{locationName}</Text>
            <Icon name="ChevronDown" size={14} color={colors.cement} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity className="bg-primary flex-row items-center justify-center py-md rounded-sz-sm gap-2 w-full" onLayout={onSearchButtonLayout} onPress={onSearch}>
          <Icon name="Search" size={20} color={colors.white} />
          <Text className="text-white font-bold text-base">Tìm kiếm ngay</Text>
        </TouchableOpacity>

        <View className="w-full" onLayout={onIndustryHeaderLayout}>
          <IndustryList industries={industries} />
        </View>

        <View className="w-full">
           <BannerSection />
        </View>
      </ImageBackground>
    </View>
  );
};
