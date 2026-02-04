import React, { useEffect } from 'react';
import { Alert, Pressable, StyleSheet } from 'react-native';
import { Text, View } from '@/components/ui/themed';
import { Link, useRouter } from 'expo-router';
import { GetJobsParams } from '@/services/job-service';
import { useGetJobs } from '@/hooks/services/use-job-service';
import { HeaderActionProps, HeaderProps, Screen } from '../ui/screen';
import colors from '@/constants/colors';
import { useJobStore } from '@/store/use-job-store';
import { JobListItemDto } from '@/types/job-dto';
import CardProduct, { CardProductType } from './card-product';
import { sampleProducts } from '@/lib/data/mock-data';

export default function JobList({ params }: { params: GetJobsParams }) {
  const router = useRouter();
  const { data: jobs, isLoading } = useGetJobs(params);
  const { setJobs } = useJobStore();

  const goDetail = (job: CardProductType, index: number) => {

    setJobs(jobs?.items || null);
    const paths = job.url.split('/');
    router.push({
      pathname: '/jobs/[jobtype]/[detail]',
      params: { jobtype: paths[1], detail: paths[2], id: job.id, offset: index }
    });
  }

  const headerLeft: HeaderActionProps = {
    icon: 'ArrowLeftCircle',
    iconColor: colors.white,
    className: 'flex-row text-white'
  }

  if (isLoading) return <View><Text>Loading...</Text></View>;

  return (
    <Screen
      preset='auto'
      headerShown
      headerLeft={headerLeft}
    >
      <View className=''></View>
      <View style={styles.container}>
        {sampleProducts.map((job, index) => (
          <CardProduct
            key={index}
            item={job}
            onApply={() => goDetail(job, index)}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 0,
    padding: 10,
    gap: 12
  },
  homeScreenFilename: {
    marginVertical: 7,
  },
  codeHighlightContainer: {
    borderRadius: 3,
    paddingHorizontal: 4,
  },
  getStartedText: {
    fontSize: 17,
    lineHeight: 24,
    textAlign: 'center',
  },
  helpContainer: {
    marginTop: 15,
    marginHorizontal: 20,
  },
  helpLink: {
    paddingVertical: 15,
  },
  helpLinkText: {
    textAlign: 'left',
  },
});
