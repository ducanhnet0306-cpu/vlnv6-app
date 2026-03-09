import React from 'react';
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
  const totalPages = banners?.length ?? 0;
  const bannerWidth = Math.max(0, width - 32);
  const { currentPage, handleCarouselProgress, isAutoPlay } = usePaginationController({
    totalPages,
    mode: 'auto',
    layoutAnimationDuration: 220,
  });

  if (isLoading || !banners || totalPages === 0) {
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
        data={banners}
        scrollAnimationDuration={1000}
        onProgressChange={(_, absoluteProgress) => handleCarouselProgress(absoluteProgress)}
        renderItem={({ item }: { item: BannerDto }) => {
          const imageUri = normalizeBannerUri(item);
          return (
            <View className="flex-1 justify-center overflow-hidden rounded-2xl">
              {imageUri ? (
                <Image
                  source={{ uri: imageUri }}
                  style={styles.bannerImage}
                  contentFit="fill"
                />
              ) : null}
            </View>
          );
        }}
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
