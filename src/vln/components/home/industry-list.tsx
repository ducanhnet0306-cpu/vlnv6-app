import React, { useState, useEffect, useMemo, memo, useCallback } from 'react';
import { Dimensions, FlatList, NativeScrollEvent, NativeSyntheticEvent, TouchableOpacity, StyleSheet, PixelRatio, Platform, LayoutAnimation, UIManager } from 'react-native';
import { Image } from 'expo-image';
import { Asset } from 'expo-asset';
import Animated, { Easing, useSharedValue, useAnimatedStyle, withRepeat, withTiming, withSequence } from 'react-native-reanimated';
import { View, Text } from '@/components/ui/themed';
import { Icon } from '@/components/ui/icon';
import colors from '@/constants/colors';
import { QuickLinkDto } from '@/types/filter-dto';
import { useRouter } from 'expo-router';
import { commonStyles } from '@/constants/styles';
import { getIndustryIcon } from '@/lib/utils/icon';
import { PointerFill } from '@/components/icons/pointer-icon';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PAGE_WIDTH = SCREEN_WIDTH - 32;
const ITEMS_PER_PAGE = 5;
const ICON_SPRITE = require('@/assets/images/icon-jobs-home.png');
const ICON_SPRITE_ASSET = Asset.fromModule(ICON_SPRITE);
const ICON_SPRITE_URI = ICON_SPRITE_ASSET.localUri ?? ICON_SPRITE_ASSET.uri;
const ICON_SPRITE_WIDTH = ICON_SPRITE_ASSET.width ?? 0;
const ICON_SPRITE_HEIGHT = ICON_SPRITE_ASSET.height ?? 0;
const DEVICE_SCALE = PixelRatio.get();
const alignToPixel = (value: number) => PixelRatio.roundToNearestPixel(value);
const MAX_SPRITE_DIMENSION = 8192;
const SPRITE_RENDER_SCALE = ICON_SPRITE_WIDTH && ICON_SPRITE_HEIGHT
  ? Math.min(1, MAX_SPRITE_DIMENSION / Math.max(ICON_SPRITE_WIDTH, ICON_SPRITE_HEIGHT))
  : 1;
const SPRITE_ICON_SCALE_ANDROID = 1.2;
const SPRITE_ICON_SCALE_IOS = 0.9;
const SPRITE_ICON_SCALE = Platform.OS === 'android' ? SPRITE_ICON_SCALE_ANDROID : SPRITE_ICON_SCALE_IOS;
const SPRITE_TARGET_SCALE = Platform.OS === 'android' ? 2 / DEVICE_SCALE : 1;
const SPRITE_DRAW_SCALE = SPRITE_RENDER_SCALE * SPRITE_ICON_SCALE * SPRITE_TARGET_SCALE;
const SPRITE_DRAW_WIDTH = alignToPixel(ICON_SPRITE_WIDTH * SPRITE_DRAW_SCALE);
const SPRITE_DRAW_HEIGHT = alignToPixel(ICON_SPRITE_HEIGHT * SPRITE_DRAW_SCALE);
const SPRITE_SOURCE =
  Platform.OS === 'android' && ICON_SPRITE_URI
    ? { uri: ICON_SPRITE_URI }
    : ICON_SPRITE;
const ICON_VIEW_SIZE_ANDROID = 36;
const ICON_VIEW_SIZE_IOS = 28;
const ICON_VIEW_SIZE = Platform.OS === 'android' ? ICON_VIEW_SIZE_ANDROID : ICON_VIEW_SIZE_IOS;
const LEFT_ICON_BASE_SIZE = 30;
const RIGHT_ICON_BASE_WIDTH = 24;
const MAX_VISIBLE_DOTS = 3;
const DOT_SIZE = 6;
const DOT_ACTIVE_WIDTH = 19;
const DOT_GAP = 4;
const DOT_STEP = DOT_SIZE + DOT_GAP;
const DOT_RADIUS = 999;
const DOT_ACTIVE_COLOR = '#084AB9';
const DOT_INACTIVE_COLOR = 'rgba(177, 179, 181, 0.5)';

if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

const parseSpriteCoord = (value?: string) => {
  if (!value) return 0;
  const parsed = Number.parseFloat(value.replace('px', ''));
  return Number.isFinite(parsed) ? parsed : 0;
};

// API có thể trả về tọa độ dương (x,y) hoặc background-position âm.
// Chuẩn hóa về giá trị translate để đặt đúng vị trí trong sprite.
const toSpriteTranslate = (value: string | undefined, coordScale: number) => {
  const raw = parseSpriteCoord(value);
  const normalized = raw <= 0 ? raw : -raw;
  return alignToPixel(normalized * coordScale);
};

const getIconOffsets = (rawX: number) => {
  const isRightColumn = Math.abs(rawX) >= 200;
  const baseWidth = isRightColumn ? RIGHT_ICON_BASE_WIDTH : LEFT_ICON_BASE_SIZE;
  const renderWidth = baseWidth * SPRITE_DRAW_SCALE;
  const renderHeight = LEFT_ICON_BASE_SIZE * SPRITE_DRAW_SCALE;
  return {
    x: alignToPixel((ICON_VIEW_SIZE - renderWidth) / 2),
    y: alignToPixel((ICON_VIEW_SIZE - renderHeight) / 2),
  };
};

const getSpriteTransforms = (item: QuickLinkDto, coordScale: number) => {
  const rawX = parseSpriteCoord(item.icon_pos?.x);
  const offsets = getIconOffsets(rawX);
  return [
    { translateX: toSpriteTranslate(item.icon_pos?.x, coordScale) + offsets.x },
    { translateY: toSpriteTranslate(item.icon_pos?.y, coordScale) + offsets.y },
  ];
};

interface IndustryListProps {
  industries: QuickLinkDto[];
}

interface IndustryPaginationDotProps {
  isActive: boolean;
  isLast: boolean;
}

const IndustryPaginationDot: React.FC<IndustryPaginationDotProps> = memo(({
  isActive,
  isLast,
}) => {
  return (
    <View
      style={[
        styles.dot,
        isActive ? styles.dotActive : styles.dotInactive,
        !isLast && styles.dotSpacing,
      ]}
    />
  );
});

const styles = StyleSheet.create({
  pageContainer: {
    width: PAGE_WIDTH,
  },
  iconContainer: {
    width: ICON_VIEW_SIZE,
    height: ICON_VIEW_SIZE,
  },
  spriteImage: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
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
export const IndustryList: React.FC<IndustryListProps> = memo(({ industries }) => {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const [showHint, setShowHint] = useState(false);
  const hintOpacity = useSharedValue(0);
  const hintTranslateX = useSharedValue(10);
  const hintScale = useSharedValue(0.95);
  const hintRotate = useSharedValue(10);
  const dotsTranslateX = useSharedValue(0);
  const [useSprite, setUseSprite] = useState(true);
  const coordScale = useMemo(() => {
    let maxAbsX = 0;
    let maxAbsY = 0;
    industries.forEach((item) => {
      if (!item.icon_pos) return;
      const x = Math.abs(parseSpriteCoord(item.icon_pos.x));
      const y = Math.abs(parseSpriteCoord(item.icon_pos.y));
      if (x > maxAbsX) maxAbsX = x;
      if (y > maxAbsY) maxAbsY = y;
    });
    const scaleX = ICON_SPRITE_WIDTH && maxAbsX > ICON_SPRITE_WIDTH ? ICON_SPRITE_WIDTH / maxAbsX : 1;
    const scaleY = ICON_SPRITE_HEIGHT && maxAbsY > ICON_SPRITE_HEIGHT ? ICON_SPRITE_HEIGHT / maxAbsY : 1;
    return SPRITE_DRAW_SCALE * Math.min(scaleX, scaleY);
  }, [industries]);

  useEffect(() => {
    if (industries.length === 0) {
      setShowHint(false);
      hintOpacity.value = 0;
      hintTranslateX.value = 10;
      hintScale.value = 0.95;
      hintRotate.value = 10;
      return;
    }

    setShowHint(true);
    hintOpacity.value = 0;
    hintTranslateX.value = 10;
    hintScale.value = 0.95;
    hintRotate.value = 10;
    // Chạy animation gợi ý với số lần lặp hữu hạn để tránh chạy vô hạn trong nền
    hintOpacity.value = withRepeat(
      withSequence(
        withTiming(0.2, { duration: 150 }),
        withTiming(1, { duration: 240, easing: Easing.out(Easing.cubic) }),
        withTiming(1, { duration: 320 }),
        withTiming(0, { duration: 260, easing: Easing.in(Easing.cubic) }),
        withTiming(0, { duration: 120 })
      ),
      4,
      false
    );

    hintTranslateX.value = withRepeat(
      withSequence(
        withTiming(10, { duration: 160, easing: Easing.out(Easing.quad) }),
        withTiming(-24, { duration: 520, easing: Easing.out(Easing.cubic) }),
        withTiming(-28, { duration: 140, easing: Easing.inOut(Easing.quad) }),
        withTiming(10, { duration: 270, easing: Easing.in(Easing.cubic) })
      ),
      4,
      false
    );

    hintScale.value = withRepeat(
      withSequence(
        withTiming(0.95, { duration: 120 }),
        withTiming(1.08, { duration: 300, easing: Easing.out(Easing.back(1.2)) }),
        withTiming(1, { duration: 300 }),
        withTiming(0.95, { duration: 370 })
      ),
      4,
      false
    );

    hintRotate.value = withRepeat(
      withSequence(
        withTiming(10, { duration: 140 }),
        withTiming(-10, { duration: 520, easing: Easing.out(Easing.cubic) }),
        withTiming(-14, { duration: 140 }),
        withTiming(10, { duration: 290, easing: Easing.in(Easing.cubic) })
      ),
      4,
      false
    );

    const timer = setTimeout(() => {
      setShowHint(false);
      hintOpacity.value = 0;
      hintTranslateX.value = 10;
      hintScale.value = 0.95;
      hintRotate.value = 10;
    }, 5400);

    return () => {
      clearTimeout(timer);
      hintOpacity.value = 0;
      hintTranslateX.value = 10;
      hintScale.value = 0.95;
      hintRotate.value = 10;
    };
  }, [industries.length, hintOpacity, hintTranslateX, hintScale, hintRotate]);

  const hintAnimatedStyle = useAnimatedStyle(() => ({
    opacity: hintOpacity.value,
    transform: [
      { translateY: -20 },
      { translateX: hintTranslateX.value },
      { rotate: `${hintRotate.value}deg` },
      { scale: hintScale.value },
    ],
  }));

  const industryPages = useMemo(() => {
    const pages = [];
    for (let i = 0; i < industries.length; i += ITEMS_PER_PAGE) {
      pages.push(industries.slice(i, i + ITEMS_PER_PAGE));
    }
    return pages;
  }, [industries]);

  const totalPages = industryPages.length;
  const visibleDotCount = Math.min(totalPages, MAX_VISIBLE_DOTS);
  const dotsViewportWidth = visibleDotCount > 0
    ? DOT_ACTIVE_WIDTH + ((visibleDotCount - 1) * DOT_SIZE) + ((visibleDotCount - 1) * DOT_GAP)
    : 0;

  useEffect(() => {
    const maxOffsetIndex = Math.max(0, totalPages - MAX_VISIBLE_DOTS);
    const startSlidingFromDot = Math.max(1, MAX_VISIBLE_DOTS - 1);
    const targetOffsetIndex = Math.min(Math.max(0, currentPage - startSlidingFromDot), maxOffsetIndex);
    dotsTranslateX.value = withTiming(-(targetOffsetIndex * DOT_STEP), { duration: 220 });
  }, [currentPage, totalPages, dotsTranslateX]);

  const dotsTrackAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: dotsTranslateX.value }],
  }));

  const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const newPage = Math.round(contentOffsetX / PAGE_WIDTH) + 1;
    if (newPage !== currentPage && newPage >= 1 && newPage <= totalPages) {
      LayoutAnimation.configureNext({
        duration: 220,
        create: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
        update: { type: LayoutAnimation.Types.easeInEaseOut },
        delete: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
      });
      setCurrentPage(newPage);
    }
  }, [currentPage, totalPages]);

  const renderPage = useCallback(({ item: pageItems }: { item: QuickLinkDto[] }) => (
    <View style={styles.pageContainer}>
      {pageItems.map((item, index) => (
        <TouchableOpacity
          key={item.id}
          className={`flex-row items-center p-md ${index < pageItems.length - 1 ? 'border-b border-background-divider' : ''}`}
          onPress={() => {
            router.push({
              pathname: '/jobs/[jobtype]',
              params: { jobtype: 'tat-ca-viec-lam', industryName: item.name }
            } as any);
          }}
        >
          <View
            className="items-center justify-center mr-sm overflow-hidden"
            style={styles.iconContainer}
          >
            {useSprite && ICON_SPRITE_WIDTH > 0 && ICON_SPRITE_HEIGHT > 0 && item.icon_pos?.x != null && item.icon_pos?.y != null ? (
              <Image
                source={SPRITE_SOURCE}
                contentFit="fill"
                allowDownscaling={false}
                style={[
                  styles.spriteImage,
                  {
                    width: SPRITE_DRAW_WIDTH,
                    height: SPRITE_DRAW_HEIGHT,
                    transform: getSpriteTransforms(item, coordScale),
                  },
                ]}
                onError={() => setUseSprite(false)}
              />
            ) : (
              <Icon name={getIndustryIcon(item.name)} size={18} color={colors.primary} />
            )}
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
  ), [router, useSprite, coordScale]);

  return (
    <View 
      className="bg-white rounded-xl overflow-hidden pt-4 pb-2"
      style={commonStyles.shadow.sm}
    >
      <View className="flex-row justify-between items-center px-lg mb-2">
        <Text className="font-bold text-base text-text-dark">Việc theo ngành nghề</Text>
        <TouchableOpacity
          className="flex-row items-center gap-1"
          onPress={() => {
            router.push({
              pathname: '/jobs/[jobtype]',
              params: { jobtype: 'tat-ca-viec-lam' }
            } as any);
          }}
        >
          <Text className="text-xs font-medium text-brand-bright">Xem tất cả</Text>
          <Icon name="ChevronRight" size={12} color={colors.hyperlink} />
        </TouchableOpacity>
      </View>
      <View className="h-px bg-background-divider mx-md mb-2" />

      <FlatList
        data={industryPages}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        keyExtractor={(_, index) => index.toString()}
        getItemLayout={(_, index) => ({
          length: PAGE_WIDTH,
          offset: PAGE_WIDTH * index,
          index,
        })}
        renderItem={renderPage}
      />

      {totalPages > 0 ? (
        <View className="mt-2 items-center justify-center">
          <View style={[styles.dotsViewport, { width: dotsViewportWidth }]}>
            <Animated.View style={[styles.dotsTrack, dotsTrackAnimatedStyle]}>
              {Array.from({ length: totalPages }).map((_, index) => {
                const page = index + 1;
                return (
                  <IndustryPaginationDot
                    key={`industry-dot-${page}`}
                    isActive={page === currentPage}
                    isLast={index === totalPages - 1}
                  />
                );
              })}
            </Animated.View>
          </View>
        </View>
      ) : null}

      {showHint && (
        <Animated.View
          className="absolute right-2 top-1/2 flex-row items-center"
          style={hintAnimatedStyle}
          pointerEvents="none"
        >
          <PointerFill width={40} height={40} />
        </Animated.View>
      )}
    </View>
  );
});

