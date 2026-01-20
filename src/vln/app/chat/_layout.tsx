import React from 'react';
import { Stack, useRouter } from 'expo-router';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ChatLayout() {
  const router = useRouter();
  return (
    <Stack
      screenOptions={{
        //headerShown: true,
        headerStyle: { backgroundColor: '#FF8C00' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
        animation: 'slide_from_right',
        headerBackTitle: 'Trang chủ', 
      }}
    >
      <Stack.Screen 
        name="[jobtype]/index" 
        options={{ title: 'Tìm việc làm',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="black" />
            </TouchableOpacity>
          ),
        }} 
      />
      <Stack.Screen
        name="index"
        options={{ title: 'Tin nhắn' }}
      />
      <Stack.Screen
        name="[id]"
        options={{ title: 'Hội thoại' }}
      />
    </Stack>
  );
}