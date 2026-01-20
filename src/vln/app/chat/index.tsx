import React from 'react';
import { useAuthStore } from '@/store/use-auth-store';
import { Text, View } from '@/components/ui/themed';

export default function ChatDetail() {
  const { user } = useAuthStore();
  
  const primaryColor = user?.role === 'employer' ? '#007AFF' : '#FF8C00';

  return (
    <View style={{ flex: 1 }}>
       <Text style={{ color: primaryColor }}>Danh sách chat</Text>
    </View>
  );
}