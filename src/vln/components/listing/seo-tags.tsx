import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Icon } from '../ui/icon';
import { useCommonStore } from '@/store/use-comon-store';

interface SeoTag {
  id: string;
  label: string;
  url: string;
  color?: string;
}

interface SeoTagsProps {
  tags?: SeoTag[];
  onTagPress?: (tag: SeoTag) => void;
}

// Dữ liệu mẫu cho thẻ SEO có màu
const defaultTags: SeoTag[] = [
  { id: '1', label: 'Công nhân chăn nuôi', url: '/cong-nhan-chan-nuoi', color: '#fef3c7' },
  { id: '2', label: 'Công nhân nuôi lớn', url: '/cong-nhan-nuoi-lon', color: '#fee2e2' },
  { id: '3', label: 'Công nhân Acecook', url: '/cong-nhan-acecook', color: '#dbeafe' },
  { id: '4', label: 'Nhân viên bán hàng', url: '/nhan-vien-ban-hang', color: '#fef3c7' },
  { id: '5', label: 'Thợ may', url: '/tho-may', color: '#fee2e2' },
  { id: '6', label: 'Lái xe', url: '/lai-xe', color: '#dbeafe' },
  { id: '7', label: 'Bảo vệ', url: '/bao-ve', color: '#fef3c7' },
  { id: '8', label: 'Phục vụ nhà hàng', url: '/phuc-vu-nha-hang', color: '#fee2e2' },
];

export const SeoTags: React.FC<SeoTagsProps> = ({
  tags = defaultTags,
  onTagPress
}) => {
  const scrollViewRef = useRef<ScrollView>(null);
  const { seoTagsScrollPosition, setSeoTagsScrollPosition } = useCommonStore();

  const handleScrollLeft = () => {
    const newPosition = Math.max(0, seoTagsScrollPosition - 200);
    scrollViewRef.current?.scrollTo({ x: newPosition, y: 0, animated: true });
    setSeoTagsScrollPosition(newPosition);
  };

  const handleScrollRight = () => {
    const newPosition = seoTagsScrollPosition + 200;
    scrollViewRef.current?.scrollTo({ x: newPosition, y: 0, animated: true });
    setSeoTagsScrollPosition(newPosition);
  };

  const handleTagPress = (tag: SeoTag) => {
    onTagPress?.(tag);
  };

  return (
    <View className="bg-white relative py-3">
      {/* Danh sách thẻ cuộn */}
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        className="bg-white"
        contentContainerStyle={{ paddingHorizontal: 10, gap: 6 }}
        scrollEventThrottle={16}
        style={styles.scrollView}
      >
        <View className="flex-row gap-2">
          {tags.map((tag) => (
            <TouchableOpacity
              key={tag.id}
              style={{ backgroundColor: tag.color || '#f0f0f0', paddingHorizontal: 16, paddingVertical: 12, minWidth: 70 }}
              onPress={() => handleTagPress(tag)}
              activeOpacity={0.8}
            >
              <Text style={styles.tagText} numberOfLines={2}>{tag.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Nút cuộn trái */}
      <View style={styles.leftButtonContainer}>
        <TouchableOpacity
          style={styles.scrollButton}
          onPress={handleScrollLeft}
        >
          <Icon name="ChevronLeft" size={16} color="#212325" />
        </TouchableOpacity>
      </View>

      {/* Nút cuộn phải */}
      <View style={styles.rightButtonContainer}>
        <TouchableOpacity
          style={styles.scrollButton}
          onPress={handleScrollRight}
        >
          <Icon name="ChevronRight" size={16} color="#212325" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  tagText: {
    color: '#000',
    textAlign: 'center',
    fontFamily: 'Arial',
    fontSize: 15,
    fontWeight: '400',
    lineHeight: 23,
    letterSpacing: 0.038,
  },
  scrollView: {
  },
  scrollButton: {
    width: 32,
    height: 32,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  leftButtonContainer: {
    position: 'absolute',
    left: 8,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    zIndex: 10,
  },
  rightButtonContainer: {
    position: 'absolute',
    right: 8,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    zIndex: 10,
  },
});

