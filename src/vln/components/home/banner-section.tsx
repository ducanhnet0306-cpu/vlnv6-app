import React, { useCallback, useMemo } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { View } from '@/components/ui/themed';
import Carousel from 'react-native-reanimated-carousel';
import { useGetBanners } from '@/hooks/services/use-banner-service';
import { API_ENDPOINTS } from '@/constants/api';
import { BannerDto } from '@/types/banner-dto';
import { PaginationDots, usePaginationController } from '@/components/ui/pagination-dots';

const styles = StyleSheet.create({
  bannerImage: {
    width: '100%',
    height: '100%',
  },
});

const normalizeBannerUri = (item: BannerDto) => {
  const raw = item.media_url || item.image || item.media_mobile_url || '';
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith('//')) return `https:${raw}`;

  const base = process.env.EXPO_PUBLIC_API_URL || '';
  if (!base) return raw;

  const normalizedBase = base.replace(/\/$/, '');
  if (raw.startsWith('/')) return `${normalizedBase}${raw}`;
  return `${normalizedBase}/${raw}`;
};

export const BannerSection = () => {
  const { width } = useWindowDimensions();
  const { data: banners, isLoading } = useGetBanners(API_ENDPOINTS.BANNER.HOME_CODE);
  const normalizedBanners = useMemo(() => {
    return (banners ?? [])
      .map((item) => ({
        id: item.id,
        imageUri: normalizeBannerUri(item),
      }))
      .filter((item) => Boolean(item.imageUri));
  }, [banners]);
  const totalPages = normalizedBanners.length;
  const bannerWidth = Math.max(0, width - 32);
  const { currentPage, handleCarouselProgress, isAutoPlay } = usePaginationController({
    totalPages,
    mode: 'auto',
    layoutAnimationDuration: 220,
  });
  const handleProgressChange = useCallback((_: number, absoluteProgress: number) => {
    handleCarouselProgress(absoluteProgress);
  }, [handleCarouselProgress]);
  const renderBannerItem = useCallback(({ item }: { item: { id?: number; imageUri: string } }) => (
    <View className="flex-1 justify-center overflow-hidden rounded-2xl">
      <Image
        source={{ uri: item.imageUri }}
        style={styles.bannerImage}
        contentFit="fill"
        cachePolicy="memory-disk"
      />
    </View>
  ), []);

  if (isLoading || totalPages === 0) {
    return null; 
  }

  return (
    <View className="relative items-center">
      <Carousel
        loop
        width={bannerWidth}
        height={148}
        autoPlay={isAutoPlay}
        autoPlayInterval={5000}
        data={normalizedBanners}
        scrollAnimationDuration={1000}
        onProgressChange={handleProgressChange}
        renderItem={renderBannerItem}
      />
      <PaginationDots
        totalPages={totalPages}
        currentPage={currentPage}
        maxVisibleDots={3}
        trackAnimationDuration={220}
        wrapperClassName="absolute bottom-sm w-full flex-row justify-center items-center"
      />
    </View>
  );
};
