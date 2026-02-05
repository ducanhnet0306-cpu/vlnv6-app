import React from 'react';
import { Dimensions, Image, View as RNView } from 'react-native';
import { View } from '@/components/ui/themed';
import Carousel from 'react-native-reanimated-carousel';
import { useGetBanners } from '@/hooks/services/use-banner-service';
import { API_ENDPOINTS } from '@/constants/api';
import { BannerDto } from '@/types/banner-dto';

const { width } = Dimensions.get('window');

export const BannerSection = () => {
  const { data: banners, isLoading } = useGetBanners(API_ENDPOINTS.BANNER.HOME_CODE);

  if (isLoading || !banners || banners.length === 0) {
    return null; 
  }

  return (
    <View>
      <Carousel
        loop
        width={width}
        height={148}
        autoPlay={true}
        data={banners}
        scrollAnimationDuration={1000}
        renderItem={({ item }: { item: BannerDto }) => (
          <View className="flex-1 px-4 justify-center">
            <Image
              source={{ uri: item.media_url || item.image || item.media_mobile_url }}
              className="w-full h-full rounded-2xl"
              resizeMode="stretch"
            />
          </View>
        )}
      />
    </View>
  );
};
