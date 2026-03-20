import React, { useCallback, useMemo } from 'react';
import { FlatList, LayoutChangeEvent, ListRenderItemInfo, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { View } from '@/components/ui/themed';
import { HomeHeader } from '@/components/home/home-header';
import { BestJobsSection } from '@/components/home/best-jobs-section';
import { CreateProfileSection, CreateProfileSectionRef } from '@/components/home/create-profile-section';
import { EnterpriseJobsSection } from '@/components/home/enterprise-jobs-section';
import { LatestJobsSection } from '@/components/home/latest-jobs-section';
import { QuickLinkDto } from '@/types/filter-dto';
import { JobListItemDto } from '@/types/job-dto';

type HomeContentItem = {
  id: string;
};

type HomeJobSectionProps = {
  onJobPress: (job: JobListItemDto) => void;
  jobTypeNameById: Map<number, string>;
  refreshKey?: number;
};

const HOME_CONTENT_ITEMS: HomeContentItem[] = [
  { id: 'best-jobs' },
  { id: 'enterprise-jobs' },
  { id: 'create-profile' },
  { id: 'latest-jobs' },
];

const HOME_JOB_SECTION_MAP: Record<string, React.ComponentType<HomeJobSectionProps>> = {
  'best-jobs': BestJobsSection,
  'enterprise-jobs': EnterpriseJobsSection,
  'latest-jobs': LatestJobsSection,
};

type HomeScrollContentProps = {
  scrollViewRef: React.RefObject<FlatList<HomeContentItem> | null>;
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  isRefreshing: boolean;
  onRefresh: () => void;
  onHomeHeaderLayout: (event: LayoutChangeEvent) => void;
  homeRefreshKey: number;
  searchKeyword: string;
  onSearch: (keywordInput: string) => void;
  quickLinksData: QuickLinkDto[];
  onSearchButtonLayout: (event: LayoutChangeEvent) => void;
  onIndustryHeaderLayout: (event: LayoutChangeEvent) => void;
  createProfileRef: React.RefObject<CreateProfileSectionRef | null>;
  onJobPress: (job: JobListItemDto) => void;
  jobTypeNameById: Map<number, string>;
};

export const HomeScrollContent: React.FC<HomeScrollContentProps> = React.memo(({
  scrollViewRef,
  onScroll,
  isRefreshing,
  onRefresh,
  onHomeHeaderLayout,
  homeRefreshKey,
  searchKeyword,
  onSearch,
  quickLinksData,
  onSearchButtonLayout,
  onIndustryHeaderLayout,
  createProfileRef,
  onJobPress,
  jobTypeNameById,
}) => {
  const homeHeaderNode = useMemo(() => (
    <View onLayout={onHomeHeaderLayout}>
      <HomeHeader
        refreshKey={homeRefreshKey}
        defaultKeyword={searchKeyword}
        onSearch={onSearch}
        industries={quickLinksData}
        onSearchButtonLayout={onSearchButtonLayout}
        onIndustryHeaderLayout={onIndustryHeaderLayout}
      />
    </View>
  ), [
    onHomeHeaderLayout,
    homeRefreshKey,
    searchKeyword,
    onSearch,
    quickLinksData,
    onSearchButtonLayout,
    onIndustryHeaderLayout,
  ]);

  // Nhóm section theo id để giữ cấu trúc Home cố định và dễ quản lý.
  const renderHomeContentItem = useCallback(({ item }: ListRenderItemInfo<HomeContentItem>) => {
    if (item.id === 'create-profile') {
      return (
        <CreateProfileSection
          ref={createProfileRef}
          quickLinks={quickLinksData}
          onJobPress={onJobPress}
          jobTypeNameById={jobTypeNameById}
          refreshKey={homeRefreshKey}
        />
      );
    }

    const SectionComponent = HOME_JOB_SECTION_MAP[item.id];
    if (SectionComponent) {
      return (
        <View>
          <View className="h-2xl bg-background-band" />
          <SectionComponent
            onJobPress={onJobPress}
            jobTypeNameById={jobTypeNameById}
            refreshKey={homeRefreshKey}
          />
        </View>
      );
    }

    return null;
  }, [onJobPress, homeRefreshKey, jobTypeNameById, quickLinksData, createProfileRef]);

  const keyExtractor = useCallback((item: HomeContentItem) => item.id, []);

  return (
    <FlatList
      ref={scrollViewRef}
      data={HOME_CONTENT_ITEMS}
      keyExtractor={keyExtractor}
      renderItem={renderHomeContentItem}
      ListHeaderComponent={homeHeaderNode}
      onScroll={onScroll}
      scrollEventThrottle={16}
      refreshing={isRefreshing}
      onRefresh={onRefresh}
      showsVerticalScrollIndicator={false}
      initialNumToRender={2}
      maxToRenderPerBatch={2}
      windowSize={5}
      removeClippedSubviews
    />
  );
});

HomeScrollContent.displayName = 'HomeScrollContent';
