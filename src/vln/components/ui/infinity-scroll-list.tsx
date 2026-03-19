import colors from '@/constants/colors';
import { ListResponse } from '@/types/response-type';
import {
  InfiniteData,
  keepPreviousData,
  useInfiniteQuery,
  UseInfiniteQueryOptions
} from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import React, { ReactElement, useCallback, useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  FlatListProps,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import Animated, { Extrapolation, interpolate, interpolateColor, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header, HeaderActionProps, headerThemeConfigs, HeaderThemeStyle } from './header';
import Loading from './loading';

const HEADER_MIN_HEIGHT = Platform.select({ ios: 44, android: 56, default: 56 });

export interface InfinityScrollListProps<T> extends Partial<FlatListProps<T>> {
  headerShown?: boolean,
  headerTheme?: HeaderThemeStyle,
  headerHeight?: number,
  headerLeft?: HeaderActionProps,
  headerShadow?: boolean;
  renderFilter?: () => React.ReactNode;

  // React Query config
  filters: any;
  queryKey: readonly unknown[];
  queryFn: (context: { pageParam: number; }) => Promise<ListResponse<T>>;

  // Render
  renderItem: ({ item, index }: { item: T; index: number }) => ReactElement;
  keyExtractor: (item: T, index: number) => string;

  // Optional props
  emptyMessage?: string;
  errorMessage?: string;
  initialPage?: number;
  onEndReachedThreshold?: number;

  // React Query options
  queryOptions?: Omit<
    UseInfiniteQueryOptions<
      ListResponse<T>,
      Error,
      InfiniteData<ListResponse<T>>,
      readonly unknown[],
      number
    >,
    'queryKey' | 'queryFn' | 'initialPageParam' | 'getNextPageParam'
  >;

  // Callbacks
  onDataLoaded?: (data: T[]) => void;
  onError?: (error: Error) => void;
}

function InfinityScrollList<T>({
  headerShown = true,
  headerTheme = 'white',
  headerHeight = HEADER_MIN_HEIGHT,
  headerLeft,
  headerShadow,
  renderFilter,
  filters,
  queryKey,
  queryFn,
  renderItem,
  keyExtractor,
  emptyMessage = 'Không có dữ liệu',
  errorMessage = 'Đã có lỗi xảy ra',
  initialPage = 0,
  onEndReachedThreshold = 0.1,
  queryOptions,
  onDataLoaded,
  onError,
  ...flatListProps
}: InfinityScrollListProps<T> & Partial<FlatListProps<T>>) {

  const { t } = useTranslation();
  const flatListRef = useRef<Animated.FlatList>(null);

  // Animated:Begin
  const headerConfig = headerThemeConfigs[headerTheme];
  const insets = useSafeAreaInsets();
  const scrollY = useSharedValue(0);
  const accumulatedDiff = useSharedValue(0);
  const maxHeight = headerHeight + insets.top;
  const minHeight = HEADER_MIN_HEIGHT + insets.top;
  const scrollDistance = headerHeight - HEADER_MIN_HEIGHT;
  const refreshOffset = useMemo(() => { return headerHeight + (insets.top || 0) + 10; }, [headerHeight, insets.top]);

  const handleScroll = useAnimatedScrollHandler({
    onScroll: (e, ctx: any) => {
      const currentY = e.contentOffset.y;
      const diff = currentY - (ctx.prevY || 0);
      ctx.prevY = currentY;

      if (currentY > 0) {
        const newDiff = accumulatedDiff.value + diff;
        accumulatedDiff.value = Math.min(Math.max(newDiff, 0), scrollDistance);
      } else {
        accumulatedDiff.value = 0;
      }
      scrollY.value = currentY;
    }
  });

  const header1Style = useAnimatedStyle(() => {
    return {
      paddingTop: insets.top,
      height: minHeight,
    };
  });

  const header2Style = useAnimatedStyle(() => {
    return {
      height: scrollDistance
    };
  });

  const headerStyle = useAnimatedStyle(() => {
    const height = interpolate(
      accumulatedDiff.value,
      [0, scrollDistance],
      [maxHeight, minHeight],
      Extrapolation.CLAMP
    );
    return {
      height,
      paddingTop: 0,
      elevation: headerShadow || scrollY.value > 5 ? 4 : 0,
      shadowOpacity: headerShadow ? 0.1 : interpolate(scrollY.value, [0, 10], [0, 0.1], Extrapolation.CLAMP),
    };
  });

  const headerTextStyle = useAnimatedStyle(() => {
    const color = interpolateColor(
      scrollY.value,
      [0, scrollDistance],
      [headerConfig.color[0], headerConfig.color[1]]
    );

    return {
      color
    };
  });

  const spacerHeightStyle = useAnimatedStyle(() => ({
    height: interpolate(
      scrollY.value,
      [0, scrollDistance],
      [maxHeight, minHeight],
      Extrapolation.CLAMP
    ),
  }));
  // Animated:End

  // Reset scroll when filters change
  useEffect(() => {
    accumulatedDiff.value = 0;
    flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [filters]);

  // React Query Infinite Query
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
    isPending,
    isFetching,
    isPlaceholderData
  } = useInfiniteQuery({
    queryKey: queryKey,
    queryFn,
    initialPageParam: initialPage,
    getNextPageParam: (lastPage, allPages) => {
      // Server báo có trang tiếp theo
      if (lastPage.hasMore) {
        // NextPage là offset tuyệt đối (vd: 30, 60, 90...)
        if (lastPage.nextPage !== undefined && lastPage.nextPage !== null) {
          return lastPage.nextPage;
        }
        // Fallback: tính offset từ tổng số item đã load
        return allPages.flatMap((p) => p.items).length;
      }
      // Fallback dựa vào total: phòng trường hợp server trả hasMore sai
      if (typeof lastPage.total === 'number' && lastPage.total > 0) {
        const loadedCount = allPages.flatMap((p) => p.items).length;
        if (loadedCount < lastPage.total) {
          return loadedCount; // offset = số item đã tải
        }
      }
      return undefined;
    },
    placeholderData: keepPreviousData,
    ...queryOptions,
  });

  const isChangingFilter = isFetching && !isFetchingNextPage && isPlaceholderData;

  // Flatten data from all pages
  const flattenedData = useMemo(() => {
    return data?.pages.flatMap((page) => page.items) ?? [];
  }, [data]);

  // Callback when data changes
  useEffect(() => {
    if (flattenedData.length > 0 && onDataLoaded) {
      onDataLoaded(flattenedData);
    }
  }, [flattenedData, onDataLoaded]);

  // Callback when error occurs
  useEffect(() => {
    if (isError && error && onError) {
      onError(error);
    }
  }, [isError, error, onError]);

  // Load more handler – chỉ block khi đang fetch page kế, tránh double-fetch
  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Refresh handler
  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  // Retry handler
  const handleRetry = useCallback(() => {
    refetch();
  }, [refetch]);

  // Render loading footer
  const renderFooter = useCallback(() => {
    if (!isFetchingNextPage) return null;

    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={colors.spinner} />
        <Text style={styles.footerText}>{t('loading_more')}</Text>
      </View>
    );
  }, [isFetchingNextPage]);

  // Render empty component
  const renderEmpty = useCallback(() => {
    if (isLoading || isPending) {
      return (
        <View style={styles.centerContainer}>
          {/* <ActivityIndicator size="small" color={colors.spinner} />
          <Text style={styles.loadingText}>{t('loading')}</Text> */}
        </View>
      );
    }

    if (isError) {
      return (
        <View style={styles.centerContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorText}>
            {error?.message || errorMessage}
          </Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={handleRetry}
            activeOpacity={0.7}
          >
            <Text style={styles.retryButtonText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyIcon}>📭</Text>
        <Text style={styles.emptyText}>{emptyMessage}</Text>
      </View>
    );
  }, [isLoading, isPending, isError, error, errorMessage, emptyMessage, handleRetry]);

  // Render end reached component
  const renderEndReached = useCallback(() => {
    if (isLoading || isError || flattenedData.length === 0) return null;
    if (hasNextPage) return null;

    return (
      <View style={styles.endReachedContainer}>
        <Text style={styles.endReachedText}>
          🎉 Bạn đã xem hết tất cả
        </Text>
      </View>
    );
  }, [isLoading, isError, flattenedData.length, hasNextPage]);

  const ListHeaderComponent = useCallback(() => {
    return <Animated.View style={spacerHeightStyle} />
  }, []);

  const renderLoading = useCallback(() => {
    if (isPending || isLoading || isChangingFilter) {
      return (<Loading />)
    }
    return null;
  }, [filters, isPending, isLoading, isChangingFilter]);

  return (
    <>
      <StatusBar animated style={"dark"} backgroundColor={headerConfig.bg[1]} />
      {headerShown &&
        <Header
          left={headerLeft}
          //right={headerRight}
          headerStyle={headerStyle}
          header1Style={header1Style}
          header2Style={header2Style}
          textStyle={headerTextStyle}
          insets={insets}
          renderFilter={renderFilter}
        />
      }
      <Animated.FlatList
        ref={flatListRef}
        onScroll={handleScroll}
        scrollEventThrottle={16}

        data={flattenedData}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={onEndReachedThreshold}
        ListHeaderComponent={headerShown ? ListHeaderComponent : undefined}
        ListFooterComponent={
          <>
            {renderFooter()}
          </>
        }
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching && !isLoading && !isChangingFilter}
            onRefresh={handleRefresh}
            progressViewOffset={refreshOffset}
            colors={[colors.spinner]}
            tintColor={colors.spinner}
          />
        }
        // Performance optimizations
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        updateCellsBatchingPeriod={50}
        windowSize={10}
        initialNumToRender={20}
        contentContainerStyle={[styles.contentContainer, (flatListProps as any).contentContainerStyle]}
        showsVerticalScrollIndicator={false}
        style={styles.flatList}
        {...(flatListProps as any)}
      />
      {renderLoading()}
    </>
  );
}

const styles = StyleSheet.create({
  flatList: {
    backgroundColor: colors.white
  },
  contentContainer: {
    paddingHorizontal: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  footerText: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 14,
    color: '#d32f2f',
    textAlign: 'center',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  retryButton: {
    backgroundColor: '#2196f3',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
  endReachedContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  endReachedText: {
    fontSize: 14,
    color: '#999',
  },
});

export default InfinityScrollList;