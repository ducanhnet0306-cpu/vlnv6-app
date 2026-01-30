import React from 'react';
import JobList from '@/components/listing/job-list';
import { Stack } from 'expo-router';

export default function JobListingScreen() {
  const params = {
    category_id: 2,
    sub_category_id: 3
  };

  return (
    <>
      <Stack.Screen options={{headerShown: false}} />
      <JobList params={params} />
    </>
  );
}