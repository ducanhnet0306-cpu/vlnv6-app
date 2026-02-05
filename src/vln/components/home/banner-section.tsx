import React, { useState } from 'react';
import { Dimensions, Image, View as RNView, LayoutAnimation, Platform, UIManager } from 'react-native';
import { View } from '@/components/ui/themed';
import Carousel from 'react-native-reanimated-carousel';
import { useGetBanners } from '@/hooks/services/use-banner-service';
import { API_ENDPOINTS } from '@/constants/api';
import { BannerDto } from '@/types/banner-dto';

const { width } = Dimensions.get('window');

if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

export const BannerSection = () => {
  const { data: banners, isLoading } = useGetBanners(API_ENDPOINTS.BANNER.HOME_CODE);
  const [activeSlide, setActiveSlide] = useState(0);
  const bannerWidth = width - 32;

  if (isLoading || !banners || banners.length === 0) {
    return null; 
  }

  const handleSnapToItem = (index: number) => {
    LayoutAnimation.configureNext({
      duration: 1000,
      create: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
      update: { type: LayoutAnimation.Types.easeInEaseOut },
      delete: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
    });
    setActiveSlide(index);
  };

  return (
    <View className="relative items-center">
      <Carousel
        loop
        width={bannerWidth}
        height={148}
        autoPlay={true}
        autoPlayInterval={3000}
        data={banners}
        scrollAnimationDuration={1000}
        onSnapToItem={handleSnapToItem}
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
      <View className="absolute bottom-[8px] w-full flex-row justify-center items-center">
        <View className="flex-row gap-[10px]">
          {banners.map((_, index) => (
            <View
              key={index}
              className={`h-1.5 rounded-full ${activeSlide === index ? 'w-6 bg-[#084AB9]' : 'w-1.5 bg-[#B1B3B5]/50'}`}
            />
          ))}
        </View>
      </View>
    </View>
  );
};
