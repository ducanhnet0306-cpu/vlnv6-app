import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Text, View } from '@/components/ui/themed';
import Colors from '@/constants/colors';
import { Link } from 'expo-router';
import { GetJobsParams } from '@/services/job-service';
import { useGetJobs } from '@/hooks/use-job-service';

export default function JobList({ params }: { params: GetJobsParams }) {
  const { data: jobs, isLoading } = useGetJobs(params);

  if (isLoading) return <View><Text>Loading...</Text></View>;

  return (
    <ScrollView>
      <View style={styles.container}>
        {jobs?.items.map((job) => (
          <Link key={job.id} 
            style={styles.helpLink}
            href={`/jobs/${job.url}`}>
            <Text style={styles.helpLinkText} lightColor={Colors.light.tint}>
              {job.title}
            </Text>
          </Link>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 0,
    padding: 10,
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
