import React from 'react';
import { Stack } from 'expo-router';
import { Header } from '@/components/layout/header';

export default function ChatLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        animation: 'default',        // 👈 iOS native
        gestureEnabled: true,         // 👈 swipe back
        fullScreenGestureEnabled: true, // 👈 swipe back from edge
        headerStyle: { backgroundColor: '#084ab9' },
        headerTintColor: '#fff',
        header: ({ options }) => (
          <Header title={options.title as string} />
        )
      }}
    />
  );
}