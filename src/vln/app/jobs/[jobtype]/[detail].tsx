import React from 'react';
import { ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import RenderHTML from 'react-native-render-html';

import { Text, View } from '@/components/ui/themed';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useGetJob } from '@/hooks/use-job-service';

const getJobId = (slug: string) => {
  const match = slug.match(/-id(\d+)(?=[?#]|$)/);
  return match ? match[1] : '0';
};

export default function JobDetailScreen() {
  const { width } = useWindowDimensions();
  const { jobtype, detail } = useLocalSearchParams();
  const { data: job, isLoading } = useGetJob(getJobId(detail as string));

  if (isLoading) return <View><Text>Loading...</Text></View>;

  const source = { html: job?.body || '' };

  return (
    <ScrollView>
      <View style={styles.container}>
        <Text style={styles.title}>{job?.title}</Text>
        <RenderHTML contentWidth={width} source={source} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    padding: 10,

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
});
