import { Stack } from 'expo-router';
import React from 'react';

// Stack bao ngoài — cho phép navigate đến các màn ngoài tabs (modal, detail...)
export default function JobsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="[jobtype]" />
      <Stack.Screen name="notification" />
      <Stack.Screen name="messages" />
      <Stack.Screen name="account" />
    </Stack>
  );
}

