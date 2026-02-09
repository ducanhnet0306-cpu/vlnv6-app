import React from 'react';
import { Dimensions, Pressable, StyleSheet } from 'react-native';
import { View } from '@/components/ui/themed';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { useJobStore } from '@/store/use-job-store';
import JobDetail from '@/components/listing/job-detail';
import { StatusBar } from 'expo-status-bar';


const getJobId = (slug: string) => {
  const match = slug.match(/-id(\d+)(?=[?#]|$)/);
  return match ? match[1] : '0';
};

const { width: PAGE_WIDTH, height: PAGE_HEIGHT } = Dimensions.get('window');
const TOP_GAP = 84;
const BOTTOM_GAP = 0;
const CARD_HEIGHT = Math.max(0, PAGE_HEIGHT - TOP_GAP - BOTTOM_GAP);

export default function JobDetailScreen() {
  const { detail, offset } = useLocalSearchParams();
  const { jobs } = useJobStore();
  const router = useRouter();
  //const { data: job, isLoading } = useGetJob(getJobId(detail as string));

  //if (isLoading) return <View><Text>Loading...</Text></View>;

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" />
      <View style={styles.container}>
        <Pressable style={styles.backdrop} onPress={() => router.back()} />
        <View style={styles.content}>
          <View style={styles.card}>
            <JobDetail jobId={getJobId(detail as string)} />
          </View>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingTop: TOP_GAP,
    paddingHorizontal: 0,
    paddingBottom: BOTTOM_GAP,
    backgroundColor: 'transparent',
    position: 'relative',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    zIndex: 0,
  },
  content: {
    zIndex: 1,
    width: '100%',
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
    height: CARD_HEIGHT,
    width: '100%',
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  }
});
