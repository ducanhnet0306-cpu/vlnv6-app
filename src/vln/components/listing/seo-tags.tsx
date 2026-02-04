import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Icon } from '../ui/icon';

interface SeoTag {
  id: string;
  label: string;
  url: string;
}

interface SeoTagsProps {
  tags?: SeoTag[];
  onTagPress?: (tag: SeoTag) => void;
}

// Mock data cho SEO tags
const defaultTags: SeoTag[] = [
  { id: '1', label: 'Công nhân chăn nuôi', url: '/cong-nhan-chan-nuoi' },
  { id: '2', label: 'Công nhân nuôi lợn', url: '/cong-nhan-nuoi-lon' },
  { id: '3', label: 'Công nhân Acecook', url: '/cong-nhan-acecook' },
  { id: '4', label: 'Nhân viên bán hàng', url: '/nhan-vien-ban-hang' },
  { id: '5', label: 'Thợ may', url: '/tho-may' },
  { id: '6', label: 'Lái xe', url: '/lai-xe' },
  { id: '7', label: 'Bảo vệ', url: '/bao-ve' },
  { id: '8', label: 'Phục vụ nhà hàng', url: '/phuc-vu-nha-hang' },
];

export const SeoTags: React.FC<SeoTagsProps> = ({ 
  tags = defaultTags, 
  onTagPress 
}) => {
  const scrollViewRef = useRef<ScrollView>(null);

  const handleScrollLeft = () => {
    scrollViewRef.current?.scrollTo({ x: -200, y: 0, animated: true });
  };

  const handleScrollRight = () => {
    scrollViewRef.current?.scrollTo({ x: 200, y: 0, animated: true });
  };

  const handleTagPress = (tag: SeoTag) => {
    onTagPress?.(tag);
  };

  return (
    <View className="bg-white py-3">
      <View className="px-4 flex-row items-center justify-between relative">
        {/* Left Scroll Button */}
        <TouchableOpacity
          className="absolute left-0 z-10 bg-white/90 p-1 rounded-full shadow-sm"
          onPress={handleScrollLeft}
          style={styles.scrollButton}
        >
          <Icon name="ChevronLeft" size={20} color="#212325" />
        </TouchableOpacity>

        {/* Scrollable Tags */}
        <ScrollView
          ref={scrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 40 }}
        >
          <View className="flex-row gap-2">
            {tags.map((tag) => (
              <TouchableOpacity
                key={tag.id}
                className="bg-[#f5f5f5] px-4 py-2 rounded-full border border-[#e3e3e5]"
                onPress={() => handleTagPress(tag)}
                activeOpacity={0.7}
              >
                <Text className="text-[13px] text-[#212325]">{tag.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* Right Scroll Button */}
        <TouchableOpacity
          className="absolute right-0 z-10 bg-white/90 p-1 rounded-full shadow-sm"
          onPress={handleScrollRight}
          style={styles.scrollButton}
        >
          <Icon name="ChevronRight" size={20} color="#212325" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  scrollButton: {
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  }
});
