import React, { memo, useMemo } from 'react';
import { ImageBackground, LayoutChangeEvent } from 'react-native';
import { View, Text } from '@/components/ui/themed';
import SearchFilterHeader from '@/components/ui/search-filter-header';
import { BannerSection } from '@/components/home/banner-section';
import { IndustryList } from './industry-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFilterStore } from '@/store/use-filter-store';
import { useFilterTags } from '@/hooks/use-job-listing';
import { QuickLinkDto } from '@/types/filter-dto';
import { createSafeTopPadding } from '@/constants/styles';

const HOME_HEADER_BACKGROUND = require('@/assets/images/bg-home-screens.png');

interface HomeHeaderProps {
  refreshKey?: number;
  onSearch: (keyword: string) => void;
  industries: QuickLinkDto[];
  onIndustryHeaderLayout?: (event: LayoutChangeEvent) => void;
  onSearchButtonLayout?: (event: LayoutChangeEvent) => void;
}

export const HomeHeader: React.FC<HomeHeaderProps> = memo(({
  refreshKey = 0,
  onSearch,
  industries,
  onIndustryHeaderLayout,
  onSearchButtonLayout,
}) => {
  const insets = useSafeAreaInsets();
  const filterTopSpacing = 12;
  const safeTopStyle = useMemo(() => createSafeTopPadding(insets.top + filterTopSpacing), [insets.top]);
  const appliedFilters = useFilterStore((s) => s.appliedFilters);
  const openAdvancedFilter = useFilterStore((s) => s.openAdvancedFilter);
  const openBasicFilter = useFilterStore((s) => s.openBasicFilter);
  const { count: filterCount } = useFilterTags(appliedFilters);

  return (
    <View className="-mb-3">
      <ImageBackground
        source={HOME_HEADER_BACKGROUND}
        className="w-full px-lg pb-2xl flex-col items-stretch gap-lg -top-3"
        style={safeTopStyle}
        resizeMode="stretch"
      >
        <SearchFilterHeader
          onPressAdvancedFilter={openAdvancedFilter}
          onPressBasicFilter={openBasicFilter}
          filterCount={filterCount}
          containerStyle={{ backgroundColor: 'transparent', paddingHorizontal: 0, paddingTop: 0, paddingBottom: 0 }}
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
