import React, { useCallback, useMemo } from 'react';
import { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent, RefreshControl, ScrollView } from 'react-native';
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
  scrollViewRef: React.RefObject<ScrollView | null>;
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

const pickComparableProps = (props: HomeScrollContentProps) => ({
  scrollViewRef: props.scrollViewRef,
  onScroll: props.onScroll,
  isRefreshing: props.isRefreshing,
  onRefresh: props.onRefresh,
  onHomeHeaderLayout: props.onHomeHeaderLayout,
  homeRefreshKey: props.homeRefreshKey,
  searchKeyword: props.searchKeyword,
  onSearch: props.onSearch,
  quickLinksData: props.quickLinksData,
  onSearchButtonLayout: props.onSearchButtonLayout,
  onIndustryHeaderLayout: props.onIndustryHeaderLayout,
  createProfileRef: props.createProfileRef,
  onJobPress: props.onJobPress,
  jobTypeNameById: props.jobTypeNameById,
} satisfies Record<keyof HomeScrollContentProps, unknown>);

const areHomeScrollContentPropsEqual = (prev: HomeScrollContentProps, next: HomeScrollContentProps) => {
  const prevComparable = pickComparableProps(prev);
  const nextComparable = pickComparableProps(next);
  const keys = Object.keys(prevComparable) as Array<keyof typeof prevComparable>;
  return keys.every((key) => Object.is(prevComparable[key], nextComparable[key]));
};

// Component này chỉ re-render khi props thực sự thay đổi để cô lập ảnh hưởng từ sticky state.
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
  const renderHomeContentItem = useCallback((item: HomeContentItem) => {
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

  const homeContentNodes = useMemo(() => HOME_CONTENT_ITEMS.map((item) => (
    <React.Fragment key={item.id}>
      {renderHomeContentItem(item)}
    </React.Fragment>
  )), [renderHomeContentItem]);

  return (
    <ScrollView
      ref={scrollViewRef}
      onScroll={onScroll}
      scrollEventThrottle={16}
      // Pull-to-refresh được giữ trong body để trải nghiệm vuốt làm mới ổn định.
      refreshControl={(
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={onRefresh}
        />
      )}
      showsVerticalScrollIndicator={false}
    >
      {homeHeaderNode}
      {homeContentNodes}
    </ScrollView>
  );
}, areHomeScrollContentPropsEqual);

HomeScrollContent.displayName = 'HomeScrollContent';
