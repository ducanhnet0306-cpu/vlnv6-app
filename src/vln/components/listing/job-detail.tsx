import React from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import RenderHTML from 'react-native-render-html';

import { Text, View } from '@/components/ui/themed';
import { useGetJob } from '@/hooks/services/use-job-service';
import { HeaderActionProps, Screen } from '@/components/ui/screen';
import colors from '@/constants/colors';

const headerLeft: HeaderActionProps = {
  icon: 'ArrowLeftCircle',
  iconColor: colors.darkest,
  className: 'flex-row text-white',
}

export default function JobDetail({ jobId }: { jobId: string }) {
  const { width } = useWindowDimensions();
  const { data: job, isLoading } = useGetJob(jobId);

  if (isLoading) return <View><Text>Loading...</Text></View>;

  const source = { html: job?.body || '' };

  return (
    <>
      <Screen
        preset='scroll'
        headerShown={true}
        headerTheme='white'
        headerLeft={headerLeft}
        full={false}
        statusBarStyle='dark'
      >
        <View style={styles.container}>
          <Text>ID: {job?.id}</Text>
          <Text style={styles.title}>{job?.title}</Text>
          <RenderHTML contentWidth={width} source={source} baseStyle={styles.body} />
          <RenderHTML contentWidth={width} source={source} baseStyle={styles.body} />
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    padding: 12
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  body: {
    fontSize: 16
  },
  separator: {
    marginVertical: 30,
    height: 1,
    width: '80%',
  },
});
