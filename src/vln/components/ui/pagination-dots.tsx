import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  LayoutAnimation,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  StyleProp,
  StyleSheet,
  UIManager,
  ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { View } from '@/components/ui/themed';

type PaginationMode = 'auto' | 'manual';

interface UsePaginationControllerOptions {
  totalPages: number;
  mode?: PaginationMode;
  pageWidth?: number;
  initialPage?: number;
  layoutAnimationDuration?: number;
}

interface UsePaginationControllerResult {
  currentPage: number;
  isAutoPlay: boolean;
  handleCarouselProgress: (absoluteProgress: number) => void;
  handleSnapToItem: (index: number) => void;
  handleManualScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
}

const DOT_SIZE = 6;
const DOT_ACTIVE_WIDTH = 19;
const DOT_GAP = 4;
const DOT_STEP = DOT_SIZE + DOT_GAP;
const DOT_RADIUS = 999;
const DOT_ACTIVE_COLOR = '#084AB9';
const DOT_INACTIVE_COLOR = 'rgba(177, 179, 181, 0.5)';
const MAX_VISIBLE_DOTS_CAP = 3;

const buildLayoutAnimation = (duration: number) => ({
  duration,
  create: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
  update: { type: LayoutAnimation.Types.easeInEaseOut },
  delete: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
});

const enableAndroidLayoutAnimation = () => {
  if (Platform.OS !== 'android') return;
  if ((global as typeof globalThis & { nativeFabricUIManager?: unknown }).nativeFabricUIManager) return;
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
};

export const usePaginationController = ({
  totalPages,
  mode = 'manual',
  pageWidth,
  initialPage = 1,
  layoutAnimationDuration = 220,
}: UsePaginationControllerOptions): UsePaginationControllerResult => {
  const safeTotalPages = Math.max(0, totalPages);
  const normalizedInitialPage = safeTotalPages > 0 ? Math.min(Math.max(initialPage, 1), safeTotalPages) : 1;
  const [currentPage, setCurrentPage] = useState(normalizedInitialPage);

  useEffect(() => {
    enableAndroidLayoutAnimation();
  }, []);

  useEffect(() => {
    setCurrentPage((prevPage) => {
      if (safeTotalPages <= 0) return 1;
      if (prevPage > safeTotalPages) return safeTotalPages;
      if (prevPage < 1) return 1;
      return prevPage;
    });
  }, [safeTotalPages]);

  const updatePage = useCallback((nextPage: number) => {
    if (safeTotalPages <= 0) return;
    const boundedPage = Math.min(Math.max(nextPage, 1), safeTotalPages);
    setCurrentPage((prevPage) => {
      if (prevPage === boundedPage) return prevPage;
      LayoutAnimation.configureNext(buildLayoutAnimation(layoutAnimationDuration));
      return boundedPage;
    });
  }, [layoutAnimationDuration, safeTotalPages]);

  const normalizePageFromIndex = useCallback((index: number) => {
    if (safeTotalPages <= 0) return 1;
    const roundedIndex = Math.round(index);
    const loopSafeIndex = ((roundedIndex % safeTotalPages) + safeTotalPages) % safeTotalPages;
    return loopSafeIndex + 1;
  }, [safeTotalPages]);

  const handleCarouselProgress = useCallback((absoluteProgress: number) => {
    if (mode !== 'auto') return;
    updatePage(normalizePageFromIndex(absoluteProgress));
  }, [mode, normalizePageFromIndex, updatePage]);

  const handleSnapToItem = useCallback((index: number) => {
    updatePage(normalizePageFromIndex(index));
  }, [normalizePageFromIndex, updatePage]);

  const handleManualScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (mode !== 'manual' || !pageWidth) return;
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const nextPage = Math.round(contentOffsetX / pageWidth) + 1;
    updatePage(nextPage);
  }, [mode, pageWidth, updatePage]);

  return {
    currentPage,
    isAutoPlay: mode === 'auto' && safeTotalPages > 1,
    handleCarouselProgress,
    handleSnapToItem,
    handleManualScroll,
    setCurrentPage,
  };
};

interface PaginationDotsProps {
  totalPages: number;
  currentPage: number;
  maxVisibleDots?: number;
  trackAnimationDuration?: number;
  wrapperClassName?: string;
  wrapperStyle?: StyleProp<ViewStyle>;
  viewportStyle?: StyleProp<ViewStyle>;
}

export const PaginationDots: React.FC<PaginationDotsProps> = memo(({
  totalPages,
  currentPage,
  maxVisibleDots,
  trackAnimationDuration = 220,
  wrapperClassName,
  wrapperStyle,
  viewportStyle,
}) => {
  const dotsTranslateX = useSharedValue(0);
  const safeTotalPages = Math.max(0, totalPages);
  const normalizedCurrentPage = safeTotalPages > 0 ? Math.min(Math.max(currentPage, 1), safeTotalPages) : 0;
  const requestedMaxVisibleDots = maxVisibleDots && maxVisibleDots > 0 ? maxVisibleDots : MAX_VISIBLE_DOTS_CAP;
  const resolvedMaxVisibleDots = Math.min(MAX_VISIBLE_DOTS_CAP, requestedMaxVisibleDots);
  const visibleDotCount = Math.min(safeTotalPages, resolvedMaxVisibleDots);

  const dotsViewportWidth = useMemo(() => {
    if (visibleDotCount <= 0) return 0;
    return DOT_ACTIVE_WIDTH + ((visibleDotCount - 1) * DOT_SIZE) + ((visibleDotCount - 1) * DOT_GAP);
  }, [visibleDotCount]);

  useEffect(() => {
    if (safeTotalPages <= 0) {
      dotsTranslateX.value = withTiming(0, { duration: trackAnimationDuration });
      return;
    }

    const maxOffsetIndex = Math.max(0, safeTotalPages - resolvedMaxVisibleDots);
    const startSlidingFromDot = Math.max(1, resolvedMaxVisibleDots - 1);
    const targetOffsetIndex = Math.min(
      Math.max(0, normalizedCurrentPage - startSlidingFromDot),
      maxOffsetIndex
    );

    dotsTranslateX.value = withTiming(-(targetOffsetIndex * DOT_STEP), { duration: trackAnimationDuration });
  }, [
    dotsTranslateX,
    normalizedCurrentPage,
    resolvedMaxVisibleDots,
    safeTotalPages,
    trackAnimationDuration,
  ]);

  const dotsTrackAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: dotsTranslateX.value }],
  }));

  if (safeTotalPages <= 0) return null;

  return (
    <View className={wrapperClassName} style={wrapperStyle}>
      <View style={[styles.dotsViewport, { width: dotsViewportWidth }, viewportStyle]}>
        <Animated.View style={[styles.dotsTrack, dotsTrackAnimatedStyle]}>
          {Array.from({ length: safeTotalPages }).map((_, index) => {
            const page = index + 1;
            return (
              <View
                key={`pagination-dot-${page}`}
                style={[
                  styles.dot,
                  page === normalizedCurrentPage ? styles.dotActive : styles.dotInactive,
                  index === safeTotalPages - 1 ? null : styles.dotSpacing,
                ]}
              />
            );
          })}
        </Animated.View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  dotsViewport: {
    overflow: 'hidden',
    alignSelf: 'center',
    height: 21,
    position: 'relative',
    justifyContent: 'center',
  },
  dotsTrack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    height: DOT_SIZE,
    borderRadius: DOT_RADIUS,
  },
  dotInactive: {
    width: DOT_SIZE,
    backgroundColor: DOT_INACTIVE_COLOR,
  },
  dotActive: {
    width: DOT_ACTIVE_WIDTH,
    backgroundColor: DOT_ACTIVE_COLOR,
  },
  dotSpacing: {
    marginRight: DOT_GAP,
  },
});
