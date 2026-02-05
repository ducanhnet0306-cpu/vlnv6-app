import React from 'react';
import { Dimensions, StyleSheet } from 'react-native';
import { View } from '@/components/ui/themed';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useGetJob } from '@/hooks/services/use-job-service';
import { useJobStore } from '@/store/use-job-store';
import JobDetail from '@/components/listing/job-detail';
import Carousel from 'react-native-reanimated-carousel';
import { StatusBar } from 'expo-status-bar';


const getJobId = (slug: string) => {
  const match = slug.match(/-id(\d+)(?=[?#]|$)/);
  return match ? match[1] : '0';
};

const { width: PAGE_WIDTH, height: PAGE_HEIGHT } = Dimensions.get('window');

export default function JobDetailScreen() {
  const { detail, offset } = useLocalSearchParams();
  const { jobs } = useJobStore();
  //const { data: job, isLoading } = useGetJob(getJobId(detail as string));

  //if (isLoading) return <View><Text>Loading...</Text></View>;

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" />
      <View style={styles.container}>
        <Carousel
          loop={false}
          width={PAGE_WIDTH}
          height={PAGE_HEIGHT}
          style={styles.carousel}
          data={jobs || []}
          defaultIndex={Number(offset)}

          mode="parallax"
          modeConfig={{
            parallaxScrollingScale: 1,      // Không thu nhỏ trang hiện tại (giữ 1 để giống Stack)
            parallaxScrollingOffset: 32,    // Khoảng cách lộ diện của trang kế tiếp (0 = khít nhau)
            parallaxAdjacentItemScale: 0.5, // Độ mờ của trang kế bên (tùy chỉnh)
          }}

          onSnapToItem={(index) => { if (jobs) console.log('Đang xem job:', jobs[index].id) }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <JobDetail jobId={getJobId(item.url)} />
            </View>
          )}
          windowSize={3}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  carousel: {
    width: PAGE_WIDTH
  },
  container: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  separator: {
    marginVertical: 30,
    height: 1,
    width: '80%',
  },
  card: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 0, // Để 0 nếu muốn full màn hình giống Stack thật
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  }
});
