import React, { ReactElement, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  FlatListProps,
  TouchableOpacity,
  Platform,
  FlatList
} from 'react-native';
import {
  useInfiniteQuery,
  UseInfiniteQueryOptions,
  InfiniteData,
  keepPreviousData
} from '@tanstack/react-query';
import { ListResponse } from '@/types/response-type';
import colors from '@/constants/colors';
import Animated, {
  Extrapolation,
  interpolate,
  interpolateColor,
  runOnJS,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header, HeaderActionProps, headerThemeConfigs, HeaderThemeStyle } from './header';
import { StatusBar } from 'expo-status-bar';
import Loading from './loading';
import { useTranslation } from 'react-i18next';

const HEADER_MIN_HEIGHT = Platform.select({ ios: 44, android: 56, default: 56 });

export interface InfinityScrollListProps<T> extends Partial<FlatListProps<T>> {
  headerShown?: boolean,
  headerTheme?: HeaderThemeStyle,
  headerHeight?: number,
  headerLeft?: HeaderActionProps,
  headerShadow?: boolean;
  renderFilter?: () => React.ReactNode;
  renderListHeader?: () => ReactElement | null;
  contentPaddingHorizontal?: number;
  enablePullToRefresh?: boolean;
  onRefresh?: () => void;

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
  showEndReachedMessage?: boolean;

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
  onScrollYChange?: (scrollY: number) => void;
  scrollNotifyStep?: number;
  scrollToTopRef?: React.MutableRefObject<(() => void) | null>;
  showStatusBar?: boolean;
}

function InfinityScrollListHome<T>({
  headerShown = true,
  headerTheme = 'white',
  headerHeight = HEADER_MIN_HEIGHT,
  headerLeft,
  headerShadow,
  renderFilter,
  renderListHeader,
  filters,
  queryKey,
  queryFn,
  renderItem,
  keyExtractor,
  emptyMessage = 'Không có dữ liệu',
  errorMessage = 'Đã có lỗi xảy ra',
  initialPage = 1,
  onEndReachedThreshold = 0.4,
  showEndReachedMessage = true,
  queryOptions,
  onDataLoaded,
  onError,
  onScrollYChange,
  scrollNotifyStep = 12,
  scrollToTopRef,
  showStatusBar = true,
  enablePullToRefresh = true,
  onRefresh,
  contentPaddingHorizontal,
  ...flatListProps
}: InfinityScrollListProps<T>) {

  const { t } = useTranslation();
  const flatListRef = useRef<any>(null);
  const AFlatList = Animated.FlatList as unknown as any;

  const headerConfig = headerThemeConfigs[headerTheme];
  const insets = useSafeAreaInsets();
  const scrollY = useSharedValue(0);
  const accumulatedDiff = useSharedValue(0);
  const maxHeight = headerHeight + insets.top;
  const minHeight = HEADER_MIN_HEIGHT + insets.top;
  const scrollDistance = Math.max(0, headerHeight - HEADER_MIN_HEIGHT);
  const refreshOffset = useMemo(() => { return headerHeight + (insets.top || 0) + 10; }, [headerHeight, insets.top]);
  const dynamicContentPadding = useMemo(() => {
    if (typeof contentPaddingHorizontal === 'number') {
      return StyleSheet.create({ content: { paddingHorizontal: contentPaddingHorizontal } }).content;
    }
    return null;
  }, [contentPaddingHorizontal]);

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

      if (onScrollYChange) {
        const prevNotifiedY = typeof ctx.prevNotifiedY === 'number' ? ctx.prevNotifiedY : 0;
        if (Math.abs(currentY - prevNotifiedY) >= scrollNotifyStep || currentY <= 0) {
          ctx.prevNotifiedY = currentY;
          runOnJS(onScrollYChange)(currentY);
        }
      }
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

  useEffect(() => {
    const ref: any = flatListRef.current;
    if (ref && typeof ref.scrollTo !== 'function') {
      ref.scrollTo = ({ x, y, animated }: { x?: number; y?: number; animated?: boolean }) => {
        const offset = typeof y === 'number' ? y : 0;
        if (typeof ref.scrollToOffset === 'function') {
          ref.scrollToOffset({ offset, animated: animated ?? true });
        }
      };
    }
  }, []);

  useEffect(() => {
    accumulatedDiff.value = 0;
    flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [filters]);

  useEffect(() => {
    if (!scrollToTopRef) return;

    scrollToTopRef.current = () => {
      accumulatedDiff.value = 0;
      scrollY.value = 0;
      flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    };

    return () => {
      scrollToTopRef.current = null;
    };
  }, [scrollToTopRef]);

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
    queryKey,
    queryFn,
    initialPageParam: initialPage,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.hasMore) return undefined;
      return lastPage.nextPage ?? allPages.length + 1;
    },
    placeholderData: keepPreviousData,
    ...queryOptions,
  });

  const isChangingFilter = isFetching && !isFetchingNextPage && isPlaceholderData;

  const flattenedData = useMemo(() => {
    return data?.pages.flatMap((page) => page.items) ?? [];
  }, [data]);

  useEffect(() => {
    if (flattenedData.length > 0 && onDataLoaded) {
      onDataLoaded(flattenedData);
    }
  }, [flattenedData, onDataLoaded]);

  useEffect(() => {
    if (isError && error && onError) {
      onError(error);
    }
  }, [isError, error, onError]);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage && !isRefetching && !isPending) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, isRefetching, isPending, fetchNextPage]);

  const handleRefresh = useCallback(() => {
    if (onRefresh) {
      onRefresh();
    }
    refetch();
  }, [onRefresh, refetch]);

  const handleRetry = useCallback(() => {
    refetch();
  }, [refetch]);

  const renderFooter = useCallback(() => {
    if (!isFetchingNextPage) return null;

    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={colors.spinner} />
        <Text style={styles.footerText}>{t('loading_more')}</Text>
      </View>
    );
  }, [isFetchingNextPage, t]);

  const renderEmpty = useCallback(() => {
    if (isLoading || isPending) {
      return (
        <View style={styles.centerContainer}></View>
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

  const renderEndReached = useCallback(() => {
    if (!showEndReachedMessage) return null;
    if (isLoading || isError || flattenedData.length === 0) return null;
    if (hasNextPage) return null;

    return (
      <View style={styles.endReachedContainer}>
        <Text style={styles.endReachedText}>
          🎉 Bạn đã xem hết tất cả
        </Text>
      </View>
    );
  }, [showEndReachedMessage, isLoading, isError, flattenedData.length, hasNextPage]);

  const ListHeaderComponent = useCallback(() => {
    if (!headerShown && !renderListHeader) {
      return null;
    }

    return (
      <>
        {headerShown ? <Animated.View style={spacerHeightStyle} /> : null}
        {renderListHeader ? renderListHeader() : null}
      </>
    );
  }, [headerShown, renderListHeader]);

  const renderLoading = useCallback(() => {
    if (isPending || isLoading || isChangingFilter) {
      return (<Loading />)
    }
    return null;
  }, [isPending, isLoading, isChangingFilter]);

  return (
    <>
      {showStatusBar && (
        <StatusBar animated style={"dark"} backgroundColor={headerConfig.bg[1]} />
      )}
      {headerShown && (
        <Header
          left={headerLeft}
          headerStyle={headerStyle}
          header1Style={header1Style}
          header2Style={header2Style}
          textStyle={headerTextStyle}
          insets={insets}
          renderFilter={renderFilter}
        />
      )}
      <AFlatList
        ref={flatListRef}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        nestedScrollEnabled={true}

        data={flattenedData}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={onEndReachedThreshold}
        ListHeaderComponent={ListHeaderComponent}
        ListFooterComponent={
          <>
            {renderFooter()}
            {renderEndReached()}
          </>
        }
        ListEmptyComponent={renderEmpty}
        refreshControl={
          enablePullToRefresh
            ? (
              <RefreshControl
                refreshing={isRefetching && !isLoading}
                onRefresh={handleRefresh}
                progressViewOffset={refreshOffset}
                colors={[colors.spinner]}
                tintColor={colors.spinner}
              />
            )
            : undefined
        }
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        updateCellsBatchingPeriod={50}
        windowSize={10}
        initialNumToRender={20}
        contentContainerStyle={[
          styles.contentContainer,
          dynamicContentPadding
        ]}
        showsVerticalScrollIndicator={false}
        style={styles.flatList}
        {...flatListProps}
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
    paddingHorizontal: 0,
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
    color: colors.spinner,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: colors.spinner,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: colors.cement,
    textAlign: 'center',
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 14,
    color: colors.danger,
    textAlign: 'center',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  retryButton: {
    backgroundColor: colors.brand,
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
    color: colors.cement,
  },
});

export default InfinityScrollListHome;
