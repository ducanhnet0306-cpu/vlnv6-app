import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { ImageBackground, LayoutChangeEvent, StyleSheet } from 'react-native';
import { View, Text } from '@/components/ui/themed';
import { BannerSection } from '@/components/home/banner-section';
import { IndustryList } from './industry-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { QuickLinkDto } from '@/types/filter-dto';
import { createSafeTopPadding } from '@/constants/styles';
import { HomeSearchBar } from './home-search-bar';

const styles = StyleSheet.create({
  backgroundImage: { top: -12 },
});

const HOME_HEADER_BACKGROUND = require('@/assets/images/bg-home-screens.png');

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
        source={HOME_HEADER_BACKGROUND}
        className="w-full px-lg pb-2xl flex-col items-center gap-lg"
        style={safeTopStyle}
        imageStyle={styles.backgroundImage}
        resizeMode="stretch"
      >
        <HomeSearchBar
          keyword={keywordInput}
          onKeywordChange={setKeywordInput}
          onSubmit={submitSearch}
          onLayout={onSearchButtonLayout}
          inputContainerClassName="flex-1 rounded-sz-sm bg-white flex-row items-center justify-between px-md py-sm"
        />

        <Text className="text-primary text-base font-bold text-center">Việc tìm đúng người. Người tìm đúng việc</Text>

        <View className="w-full" onLayout={onIndustryHeaderLayout}>
          <IndustryList industries={industries} refreshToken={refreshKey} />
        </View>

        <View className="w-full">
          <BannerSection />
        </View>
      </ImageBackground>
    </View>
  );
});

HomeHeader.displayName = 'HomeHeader';
