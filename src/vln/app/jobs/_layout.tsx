import React from 'react';
import { Slot, Stack } from 'expo-router';

export default function JobsLayout() {
  return (
    <Stack screenOptions={{
      headerShown: false,
      gestureEnabled: true,
      fullScreenGestureEnabled: true
    }}>
      <Stack.Screen name="[jobtype]/index" />
      <Stack.Screen
        name="[jobtype]/[detail]"
        options={{
          presentation: 'transparentModal',
          animation: 'slide_from_bottom',
          contentStyle: { backgroundColor: 'transparent' },
        }}
      />
    </Stack>
  );
}
