import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { FlatList, StyleSheet, useWindowDimensions } from 'react-native';
import { View } from '@/components/ui/themed';
import { useLocalSearchParams, Stack, useNavigation, useRouter } from 'expo-router';
import { useJobStore } from '@/store/use-job-store';
import JobDetail from '@/components/detail/job-detail';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

/* Trích job-id từ slug URL, luôn trả về string */
const getJobId = (slug: string): string => {
  if (!slug) return '0';
  const match = slug.match(/-id(\d+)(?=[?#]|$)/);
  return match ? match[1] : '0';
};

// Style cho trang detail
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  card: {
    flex: 1,
    backgroundColor: 'white',
  },
});

export default function JobDetailScreen() {
  const { detail, id } = useLocalSearchParams();
  const jobs = useJobStore((s) => s.jobs);
  const navigation = useNavigation();
  const { width: pageWidth } = useWindowDimensions();

  // Ẩn bottom tab bar khi vào trang detail, khôi phục khi rời
  useEffect(() => {
    const tabNavigator = navigation.getParent();
    // Lưu style cũ để restore chính xác
    const prevStyle = (tabNavigator as any)?.options?.tabBarStyle;
    tabNavigator?.setOptions({ tabBarStyle: { display: 'none' } });
    return () => {
      tabNavigator?.setOptions({ tabBarStyle: prevStyle });
    };
  }, [navigation]);

  // Memoize currentJobId: ưu tiên param `id` nếu có, fallback sang slug `detail`
  const currentJobId = useMemo(() => {
    if (id) return String(id);
    return getJobId(detail as string);
  }, [detail, id]);

  const router = useRouter();

  // Redirect sớm nếu id không hợp lệ (slug không chứa pattern -idXXX)
  useEffect(() => {
    if (currentJobId === '0') router.replace('/+not-found');
  }, [currentJobId, router]);

  // Gộp cả hai phép tính findIndex vào một memo để tránh tính trùng lặp
  // và đảm bảo type-safety (jobs?.findIndex trả number | undefined, không phải number)
  const { initialIndex, targetIndex } = useMemo(() => {
    if (!jobs?.length) return { initialIndex: 0, targetIndex: -1 };
    const idx = jobs.findIndex((j) => String(j.id) === currentJobId);
    return {
      // Clamp để tránh FlatList throw khi index vượt phạm vi
      initialIndex: Math.min(idx >= 0 ? idx : 0, jobs.length - 1),
      targetIndex: idx,
    };
  }, [jobs, currentJobId]);

  const jobList = useMemo(() => jobs ?? [], [jobs]);

  const flatListRef = useRef<FlatList>(null);

  const renderItem = useCallback(
    ({ item }: { item: (typeof jobList)[number] }) => (
      <View style={[styles.card, { width: pageWidth }]}>
        <JobDetail jobId={String(item.id)} />
      </View>
    ),
    [pageWidth],
  );

  const keyExtractor = useCallback(
    (item: (typeof jobList)[number]) => String(item.id),
    []);

  const getItemLayout = useCallback(
    (_: any, index: number) => ({
      length: pageWidth,
      offset: pageWidth * index,
      index,
    }),
    [pageWidth],
  );

  // currentJobId === '0' nghĩa là slug parse thất bại — redirect xử lý bởi useEffect ở trên
  if (currentJobId === '0') return null;

  // Nếu không có job nào trong store, hoặc job mục tiêu không nằm trong store,
  // hiển thị trực tiếp 1 trang chi tiết dựa trên `currentJobId`.
  if (!jobList.length || targetIndex === -1) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style="dark" />
        <SafeAreaView className="flex-1" edges={['top']}>
          <View style={styles.container}>
            <View style={[styles.card, { width: pageWidth }]}>
              <JobDetail jobId={String(currentJobId)} />
            </View>
          </View>
        </SafeAreaView>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" />
      <SafeAreaView className="flex-1" edges={['top']}>
        <View style={styles.container}>
          <FlatList
            ref={flatListRef}
            data={jobList}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            initialScrollIndex={initialIndex}
            getItemLayout={getItemLayout}
            onScrollToIndexFailed={({ index, averageItemLength }) => {
              flatListRef.current?.scrollToOffset({
                offset: index * averageItemLength,
                animated: false,
              });
            }}
            initialNumToRender={1}
            maxToRenderPerBatch={2}
            windowSize={3}
            removeClippedSubviews
          />
        </View>
      </SafeAreaView>
    </>
  );
}


