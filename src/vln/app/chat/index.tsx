import React from 'react';
import { useAuthStore } from '@/store/use-auth-store';
import { Text, View } from '@/components/ui/themed';
import { Link, Stack } from 'expo-router';
import { useShallow } from 'zustand/react/shallow';

export default function ChatScreen() {
  const { user } = useAuthStore(useShallow((state) => ({
    user: state.user,
  })));

  const primaryColor = user?.role === 'employer' ? '#007AFF' : '#FF8C00';

  return (
    <>
      <Stack.Screen options={{
        headerShown: true,
        title: 'Chat 1'
      }} />
      <View>
        <View>
          <Text style={{ color: primaryColor }}>Danh sách chat 1</Text>
        </View>
        <View>
          <Link
            href="/chat/chat_123">
            <Text style={{ color: primaryColor }}>
              Detail chat
            </Text>
          </Link>
        </View>
      </View>
    </>
  );
}