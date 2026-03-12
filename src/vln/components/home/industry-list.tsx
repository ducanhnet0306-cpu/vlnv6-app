import React, { useMemo, memo, useCallback, useEffect, useRef } from 'react';
import { FlatList, TouchableOpacity, StyleSheet, useWindowDimensions, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import colors from '@/constants/colors';
import { HOME_DEFAULT_JOBTYPE_SLUG, HOME_SORT_PARAMS } from '@/constants/home';
import { commonStyles, createDynamicWidth } from '@/constants/styles';
import { Icon } from '@/components/ui/icon';
import { IndustryIcon } from '@/components/ui/industry-icon';
import { View, Text } from '@/components/ui/themed';
import { SwipeHandHint } from '@/components/ui/swipe-hand-hint';
import { PaginationDots, usePaginationController } from '@/components/ui/pagination-dots';
import { useFilterStore } from '@/store/use-filter-store';
import { QuickLinkDto } from '@/types/filter-dto';

const LATEST_SORT_PARAM = HOME_SORT_PARAMS.latest;
const HORIZONTAL_PADDING = 32;
const ITEMS_PER_PAGE = 5;
const ICON_VIEW_SIZE = Platform.OS === 'android' ? 46 : 40;
const INDUSTRY_ICON_SIZE = Platform.OS === 'android' ? 34 : 28;
const MAX_VISIBLE_DOTS = 3;

interface IndustryListProps {
  industries: QuickLinkDto[];
  refreshToken?: number;
}

const styles = StyleSheet.create({
  pageContainer: {
    width: '100%',
  },
  iconContainer: {
    width: ICON_VIEW_SIZE,
    height: ICON_VIEW_SIZE,
  },
});

interface IndustryIconProps {
  item: QuickLinkDto;
}

const IndustryItemIcon = memo(({ item }: IndustryIconProps) => {
  return <IndustryIcon industryName={item.name} industrySlug={item.slug} size={INDUSTRY_ICON_SIZE} />;
});

IndustryItemIcon.displayName = 'IndustryItemIcon';
export const IndustryList: React.FC<IndustryListProps> = memo(({ industries, refreshToken = 0 }) => {
  const router = useRouter();
  const flatListRef = useRef<FlatList<QuickLinkDto[]>>(null);
  const { width } = useWindowDimensions();
  const pageWidth = Math.max(0, width - HORIZONTAL_PADDING);
  const pageWidthStyle = useMemo(() => createDynamicWidth(pageWidth), [pageWidth]);

  const industryPages = useMemo(() => {
    const pages: QuickLinkDto[][] = [];
    for (let i = 0; i < industries.length; i += ITEMS_PER_PAGE) {
      pages.push(industries.slice(i, i + ITEMS_PER_PAGE));
    }
    return pages;
  }, [industries]);

  const totalPages = industryPages.length;
  const { currentPage, handleManualScroll, setCurrentPage } = usePaginationController({
    totalPages,
    pageWidth,
    layoutAnimationDuration: 220,
  });

  const navigateToIndustry = useCallback((industryName: string) => {
    router.push({
      pathname: '/jobs/[jobtype]',
      params: { jobtype: HOME_DEFAULT_JOBTYPE_SLUG, industryName },
    });
  }, [router]);

  const navigateToAllJobs = useCallback(() => {
    useFilterStore.getState().setSortBy(LATEST_SORT_PARAM);
    router.push({
      pathname: '/jobs/[jobtype]',
      params: { jobtype: HOME_DEFAULT_JOBTYPE_SLUG, sort: LATEST_SORT_PARAM },
    });
  }, [router]);

  const pageKeyExtractor = useCallback((_: QuickLinkDto[], index: number) => `industry-page-${index + 1}`, []);

  const renderPage = useCallback(({ item: pageItems }: { item: QuickLinkDto[] }) => (
    <View style={[styles.pageContainer, pageWidthStyle]}>
      {pageItems.map((item, index) => (
        <TouchableOpacity
          key={item.id}
          className={`flex-row items-center p-md ${index < pageItems.length - 1 ? 'border-b border-background-divider' : ''}`}
          onPress={() => navigateToIndustry(item.name)}
        >
          <View
            className="items-center justify-center mr-sm overflow-hidden"
            style={styles.iconContainer}
          >
            <IndustryItemIcon item={item} />
          </View>
          <Text className="flex-1 font-medium text-text-dark">{item.name}</Text>
          <Text className="text-xs text-text-subtle">
            {item.total !== undefined || item.job_count !== undefined
              ? `${item.total ?? item.job_count}`
              : '(...)'}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  ), [pageWidthStyle, navigateToIndustry]);

  const getItemLayout = useCallback((_: ArrayLike<QuickLinkDto[]> | null | undefined, index: number) => ({
    length: pageWidth,
    offset: pageWidth * index,
    index,
  }), [pageWidth]);

  useEffect(() => {
    if (refreshToken <= 0) return;
    setCurrentPage(1);
    flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [refreshToken, setCurrentPage]);

  return (
    <View 
      className="bg-white rounded-xl overflow-hidden pt-4 pb-2"
      style={commonStyles.shadow.sm}
    >
      <View className="flex-row justify-between items-center px-lg mb-2">
        <Text className="font-bold text-base text-text-dark">Việc theo ngành nghề</Text>
        <TouchableOpacity
          className="flex-row items-center gap-1"
          onPress={navigateToAllJobs}
        >
          <Text className="text-xs font-medium text-brand-bright">Xem tất cả</Text>
          <Icon name="ChevronRight" size={12} color={colors.brandBright} />
        </TouchableOpacity>
      </View>
      <View className="h-px bg-background-divider mx-md mb-2" />

      <FlatList
        ref={flatListRef}
        data={industryPages}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleManualScroll}
        keyExtractor={pageKeyExtractor}
        getItemLayout={getItemLayout}
        renderItem={renderPage}
        initialNumToRender={1}
        maxToRenderPerBatch={1}
        windowSize={2}
        removeClippedSubviews
      />

      {totalPages > 0 ? (
        <PaginationDots
          totalPages={totalPages}
          currentPage={currentPage}
          maxVisibleDots={MAX_VISIBLE_DOTS}
          wrapperClassName="mt-2 items-center justify-center"
        />
      ) : null}

      <SwipeHandHint
        isEnabled={totalPages > 0}
        triggerKey={industries.length}
        className="absolute right-0 top-1/2 flex-row items-center"
      />
    </View>
  );
});

