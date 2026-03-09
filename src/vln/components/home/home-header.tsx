import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { ImageBackground, TouchableOpacity, TextInput, LayoutChangeEvent, StyleSheet } from 'react-native';
import { View, Text } from '@/components/ui/themed';
import { Icon } from '@/components/ui/icon';
import { BannerSection } from '@/components/home/banner-section';
import { IndustryList } from './industry-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '@/constants/colors';
import { QuickLinkDto } from '@/types/filter-dto';
import { createSafeTopPadding } from '@/constants/styles';

const styles = StyleSheet.create({
  backgroundImage: { top: -12 },
  searchInput: { lineHeight: 16 },
});

interface HomeHeaderProps {
  refreshKey?: number;
  defaultKeyword?: string;
  onSearch: (keyword: string) => void;
  industries: QuickLinkDto[];
  onIndustryHeaderLayout?: (event: LayoutChangeEvent) => void;
  onSearchButtonLayout?: (event: LayoutChangeEvent) => void;
}

export const HomeHeader: React.FC<HomeHeaderProps> = memo(({
  refreshKey = 0,
  defaultKeyword = '',
  onSearch,
  industries,
  onIndustryHeaderLayout,
  onSearchButtonLayout,
}) => {
  const insets = useSafeAreaInsets();
  const filterTopSpacing = 12;
  const [keywordInput, setKeywordInput] = useState(defaultKeyword);
  const safeTopStyle = useMemo(() => createSafeTopPadding(insets.top + filterTopSpacing), [insets.top]);

  useEffect(() => {
    setKeywordInput(defaultKeyword);
  }, [defaultKeyword]);

  const submitSearch = useCallback(() => {
    onSearch(keywordInput.trim());
  }, [keywordInput, onSearch]);

  return (
    <View>
      <ImageBackground
        source={require('@/assets/images/bg-home-screens.png')}
        className="w-full px-lg pb-2xl flex-col items-center gap-lg"
        style={safeTopStyle}
        imageStyle={styles.backgroundImage}
        resizeMode="stretch"
      >
        <View className="w-full flex-row items-center gap-lg" onLayout={onSearchButtonLayout}>
          <View className="w-6 h-6 items-center justify-center">
            <Icon name="Menu" size={24} color={colors.darkest} strokeWidth={2} />
          </View>

          <View className="flex-1 rounded-sz-sm bg-white flex-row items-center justify-between px-md py-sm">
            <TextInput
              placeholder="Nhập tên công việc, công ty..."
              placeholderTextColor={colors.cement}
              className="flex-1 text-xs text-text-dark p-0"
              style={styles.searchInput}
              value={keywordInput}
              onChangeText={setKeywordInput}
              returnKeyType="search"
              onSubmitEditing={submitSearch}
            />
            <TouchableOpacity className="items-center justify-center pl-sm" onPress={submitSearch}>
              <Icon name="Search" size={16} color={colors.cement} />
            </TouchableOpacity>
          </View>
        </View>

        <Text className="text-primary text-base font-bold text-center">Việc tìm đúng người. Người tìm đúng việc</Text>

        <View className="w-full" onLayout={onIndustryHeaderLayout}>
          <IndustryList key={`industry-list-${refreshKey}`} industries={industries} />
        </View>

        <View className="w-full">
          <BannerSection key={`banner-section-${refreshKey}`} />
        </View>
      </ImageBackground>
    </View>
  );
});

HomeHeader.displayName = 'HomeHeader';
