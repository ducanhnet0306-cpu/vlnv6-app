import React, { useState } from 'react';
import { Dimensions, Image, LayoutAnimation, Platform, StyleSheet, UIManager } from 'react-native';
import { View } from '@/components/ui/themed';
import Carousel from 'react-native-reanimated-carousel';
import { useGetBanners } from '@/hooks/services/use-banner-service';
import { API_ENDPOINTS } from '@/constants/api';
import { BannerDto } from '@/types/banner-dto';

const { width } = Dimensions.get('window');
const DOT_SIZE = 6;
const DOT_ACTIVE_WIDTH = 19;
const DOT_GAP = 4;
const DOT_RADIUS = 999;
const DOT_ACTIVE_COLOR = '#084AB9';
const DOT_INACTIVE_COLOR = 'rgba(177, 179, 181, 0.5)';

if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

const styles = StyleSheet.create({
  dotsContainer: {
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
      <View className="absolute bottom-sm w-full flex-row justify-center items-center">
        <View style={styles.dotsContainer}>
          {banners.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                activeSlide === index ? styles.dotActive : styles.dotInactive,
                index === banners.length - 1 ? null : styles.dotSpacing,
              ]}
            />
          ))}
        </View>
      </View>
    </View>
  );
};
