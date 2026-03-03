import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { Dimensions, FlatList, StyleSheet } from 'react-native';
import { View } from '@/components/ui/themed';
import { useLocalSearchParams, Stack, useNavigation } from 'expo-router';
import { useJobStore } from '@/store/use-job-store';
import JobDetail from '@/components/listing/job-detail';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

const getJobId = (slug: string) => {
  if (!slug) return 0;
  const match = slug.match(/-id(\d+)(?=[?#]|$)/);
  return match ? match[1] : '0';
};

const { width: PAGE_WIDTH, height: PAGE_HEIGHT } = Dimensions.get('window');

export default function JobDetailScreen() {
  const { detail, id } = useLocalSearchParams();
  const { jobs } = useJobStore();
  const navigation = useNavigation();

  // an bottom bar di khi vao trang detail
  useEffect(() => {
    const tabNavigator = navigation.getParent();
    tabNavigator?.setOptions({ tabBarStyle: { display: 'none' } });
    return () => {
      tabNavigator?.setOptions({
        tabBarStyle: undefined,
      });
    };
  }, [navigation]);

  const currentJobId = getJobId(detail as string);

  const initialIndex = useMemo(() => {
    if (!jobs?.length) return 0;
    const idx = jobs.findIndex((j) => String(j.id) === currentJobId);
    return idx >= 0 ? idx : 0;
  }, [jobs, currentJobId]);

  const jobList = useMemo(() => jobs ?? [], [jobs]);

  const flatListRef = useRef<FlatList>(null);

  const renderItem = useCallback(
    ({ item }: { item: (typeof jobList)[number] }) => (
      <View style={styles.card}>
        <JobDetail jobId={String(item.id)} />
      </View>
    ),
    [id],
  );

  const keyExtractor = useCallback(
    (item: (typeof jobList)[number]) => String(item.id),
    [],
  );

  const getItemLayout = useCallback(
    (_: any, index: number) => ({
      length: PAGE_WIDTH,
      offset: PAGE_WIDTH * index,
      index,
    }),
    [],
  );

  // Dự phòng trường hợp không có job nào 
  if (!jobList.length) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style="dark" />
        <View style={styles.container}>
          <View style={styles.card}>
            <JobDetail jobId={String(currentJobId)} />
          </View>
        </View>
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
            initialNumToRender={1}
            maxToRenderPerBatch={2}
            windowSize={3}
          />
        </View>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  card: {
    flex: 1,
    width: PAGE_WIDTH,
    backgroundColor: 'white',
  },
});
