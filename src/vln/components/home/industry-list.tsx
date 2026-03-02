import React, { useState, useEffect, useMemo, memo, useCallback } from 'react';
import { Dimensions, FlatList, NativeScrollEvent, NativeSyntheticEvent, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, withSequence } from 'react-native-reanimated';
import { View, Text } from '@/components/ui/themed';
import { Icon } from '@/components/ui/icon';
import colors from '@/constants/colors';
import { QuickLinkDto } from '@/types/filter-dto';
import { useRouter } from 'expo-router';
import { commonStyles } from '@/constants/styles';

const { width } = Dimensions.get('window');
const ITEMS_PER_PAGE = 5;

const getIndustryIcon = (name: string): any => {
  const lower = name.toLowerCase();
  if (lower.includes('bán hàng')) return 'ShoppingBag';
  if (lower.includes('tài xế') || lower.includes('lái xe')) return 'Car';
  if (lower.includes('shipper') || lower.includes('giao hàng')) return 'Bike';
  if (lower.includes('công nhân') || lower.includes('lao động')) return 'HardHat';
  if (lower.includes('bảo vệ') || lower.includes('an ninh')) return 'Shield';
  if (lower.includes('kế toán') || lower.includes('kiểm toán')) return 'Calculator';
  if (lower.includes('hành chính') || lower.includes('văn phòng')) return 'FileText';
  if (lower.includes('it') || lower.includes('phần mềm') || lower.includes('lập trình')) return 'Code';
  if (lower.includes('marketing') || lower.includes('truyền thông')) return 'Megaphone';
  if (lower.includes('xây dựng') || lower.includes('kiến trúc')) return 'Hammer';
  if (lower.includes('dịch vụ') || lower.includes('phục vụ')) return 'Coffee';
  return 'Briefcase';
};

interface IndustryListProps {
  industries: QuickLinkDto[];
}

export const IndustryList: React.FC<IndustryListProps> = memo(({ industries }) => {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const [showHint, setShowHint] = useState(true);
  const hintOpacity = useSharedValue(0);

  useEffect(() => {
    hintOpacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 500 }),
        withTiming(0, { duration: 500 })
      ),
      -1,
      true
    );

    const timer = setTimeout(() => {
      setShowHint(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: hintOpacity.value,
  }));

  const industryPages = useMemo(() => {
    const pages = [];
    for (let i = 0; i < industries.length; i += ITEMS_PER_PAGE) {
      pages.push(industries.slice(i, i + ITEMS_PER_PAGE));
    }
    return pages;
  }, [industries]);

  const totalPages = industryPages.length;

  const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const pageWidth = width - 32;
    const newPage = Math.round(contentOffsetX / pageWidth) + 1;
    if (newPage !== currentPage && newPage >= 1 && newPage <= totalPages) {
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
          <View className="w-sz-icon-lg h-sz-icon-lg rounded-pc-full bg-background-tint items-center justify-center mr-sm">
            <Icon name={getIndustryIcon(item.name)} size={18} color={colors.primary} />
          </View>
          <Text className="flex-1 font-medium text-text-dark">{item.name}</Text>
          <Text className="text-xs text-text-subtle">
            {item.total !== undefined || item.job_count !== undefined
              ? `(${item.total ?? item.job_count} việc làm)`
              : '(...)'}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  ), [router]);

  const keyExtractor = useCallback((_: any, index: number) => index.toString(), []);

  return (
    <View 
      className="bg-white rounded-xl overflow-hidden pt-4 pb-2"
      style={commonStyles.shadow.sm}
    >
      <View className="flex-row justify-between items-center px-lg mb-2">
        <Text className="font-bold text-base text-text-dark">Việc theo ngành nghề</Text>
        <Text className="text-xs text-text-subtle">{currentPage}/{totalPages}</Text>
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
          length: width - 32,
          offset: (width - 32) * index,
          index,
        })}
        renderItem={renderPage}
      />

      <View className="flex-row justify-center mt-2 gap-sm">
        {industryPages.map((_, index) => (
          <View
            key={index}
            className={`h-1.5 rounded-full ${currentPage === index + 1 ? 'w-6 bg-primary' : 'w-1.5 bg-background-dividerDark'}`}
          />
        ))}
      </View>

      {showHint && (
        <Animated.View
          className="absolute right-2 top-1/2 -translate-y-1/2 flex-row items-center"
          style={animatedStyle}
          pointerEvents="none"
        >
          <Icon name="ChevronsLeft" size={24} color={colors.primary} />
          <Icon name="Hand" size={24} color={colors.primary} />
        </Animated.View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  pageContainer: {
    width: width - 32,
  },
});
