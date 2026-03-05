import React from 'react';
import { Dimensions, Image } from 'react-native';
import { View } from '@/components/ui/themed';
import Carousel from 'react-native-reanimated-carousel';
import { useGetBanners } from '@/hooks/services/use-banner-service';
import { API_ENDPOINTS } from '@/constants/api';
import { BannerDto } from '@/types/banner-dto';
import { PaginationDots, usePaginationController } from '@/components/ui/pagination-dots';

const { width } = Dimensions.get('window');

export const BannerSection = () => {
  const { data: banners, isLoading } = useGetBanners(API_ENDPOINTS.BANNER.HOME_CODE);
  const totalPages = banners?.length ?? 0;
  const bannerWidth = width - 32;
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
        renderItem={({ item }: { item: BannerDto }) => (
          <View className="flex-1 justify-center overflow-hidden rounded-2xl">
            <Image
              source={{ uri: item.media_url || item.image || item.media_mobile_url }}
              className="w-full h-full"
              resizeMode="stretch"
            />
          </View>
        )}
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
