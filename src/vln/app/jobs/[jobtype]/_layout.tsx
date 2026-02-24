import React from 'react';
import { Stack } from 'expo-router';

export default function JobTypeLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        fullScreenGestureEnabled: true,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="[detail]" />
    </Stack>
  );
}
