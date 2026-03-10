import React, { useState, useMemo, memo, useCallback, useEffect, useRef } from 'react';
import { FlatList, TouchableOpacity, StyleSheet, PixelRatio, Platform, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { Asset } from 'expo-asset';
import { Icon } from '@/components/ui/icon';
import { View, Text } from '@/components/ui/themed';
import colors from '@/constants/colors';
import { HOME_DEFAULT_JOBTYPE_SLUG, HOME_SORT_PARAMS } from '@/constants/home';
import { useRouter } from 'expo-router';
import { commonStyles, createDynamicWidth } from '@/constants/styles';
import { getIndustryIcon } from '@/lib/utils/icon';
import { SwipeHandHint } from '@/components/ui/swipe-hand-hint';
import { PaginationDots, usePaginationController } from '@/components/ui/pagination-dots';
import { useFilterStore } from '@/store/use-filter-store';
import { QuickLinkDto } from '@/types/filter-dto';

const LATEST_SORT_PARAM = HOME_SORT_PARAMS.latest;
const HORIZONTAL_PADDING = 32;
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
  spriteImage: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  spriteSize: {
    width: SPRITE_DRAW_WIDTH,
    height: SPRITE_DRAW_HEIGHT,
  },
});

interface IndustryIconProps {
  item: QuickLinkDto;
  useSprite: boolean;
  coordScale: number;
  onSpriteError: () => void;
}

const IndustryIcon = memo(({ item, useSprite, coordScale, onSpriteError }: IndustryIconProps) => {
  const shouldUseSprite = useSprite
    && ICON_SPRITE_WIDTH > 0
    && ICON_SPRITE_HEIGHT > 0
    && item.icon_pos?.x != null
    && item.icon_pos?.y != null;

  const spriteTransformStyle = useMemo(() => {
    if (!shouldUseSprite) return null;
    return { transform: getSpriteTransforms(item, coordScale) };
  }, [shouldUseSprite, item.icon_pos?.x, item.icon_pos?.y, coordScale]);

  if (shouldUseSprite && spriteTransformStyle) {
    return (
      <Image
        source={SPRITE_SOURCE}
        contentFit="fill"
        allowDownscaling={false}
        style={[styles.spriteImage, styles.spriteSize, spriteTransformStyle]}
        onError={onSpriteError}
      />
    );
  }

  return <Icon name={getIndustryIcon(item.name)} size={18} color={colors.primary} />;
});

IndustryIcon.displayName = 'IndustryIcon';
export const IndustryList: React.FC<IndustryListProps> = memo(({ industries, refreshToken = 0 }) => {
  const router = useRouter();
  const flatListRef = useRef<FlatList<QuickLinkDto[]>>(null);
  const { width } = useWindowDimensions();
  const pageWidth = Math.max(0, width - HORIZONTAL_PADDING);
  const pageWidthStyle = useMemo(() => createDynamicWidth(pageWidth), [pageWidth]);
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

  const handleSpriteError = useCallback(() => setUseSprite(false), []);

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
            <IndustryIcon
              item={item}
              useSprite={useSprite}
              coordScale={coordScale}
              onSpriteError={handleSpriteError}
            />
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
  ), [useSprite, coordScale, handleSpriteError, pageWidthStyle, navigateToIndustry]);

  const getItemLayout = useCallback((_: ArrayLike<QuickLinkDto[]> | null | undefined, index: number) => ({
    length: pageWidth,
    offset: pageWidth * index,
    index,
  }), [pageWidth]);

  useEffect(() => {
    if (refreshToken <= 0) return;
    setCurrentPage(1);
    setUseSprite(true);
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

