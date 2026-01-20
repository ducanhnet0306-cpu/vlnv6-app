import React from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '@/components/ui/themed';
import Colors from '@/constants/colors';
import { Link } from 'expo-router';
import JobList from '@/components/listing/job-list';

export default function JobListingScreen() {
  const params = {
    category_id: 2,
    sub_category_id: 3
  };

  return (
    <>
      <JobList params={params} />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
  helpLink: {
    paddingVertical: 15,
  },
  helpLinkText: {
    textAlign: 'center',
  },
});
