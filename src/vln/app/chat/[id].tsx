import React from 'react';
import { useAuthStore } from '@/store/use-auth-store';
import { Text, View } from '@/components/ui/themed';
import { useShallow } from 'zustand/react/shallow';

export default function ChatDetail() {
  const { user } = useAuthStore(useShallow((state) => ({
    user: state.user,
  })));

  const primaryColor = user?.role === 'employer' ? '#007AFF' : '#FF8C00';

  return (
    <View style={{ flex: 1 }}>
      <Text style={{ color: primaryColor }}>Nội dung chat</Text>
    </View>
  );
}