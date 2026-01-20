import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useAuthStore } from '@/store/use-auth-store';

export default function SignupScreen() {
  const login = useAuthStore((state) => state.login);

  return (
    <View className="flex-1 justify-center items-center bg-white px-6">
      <Text className="text-3xl font-bold text-gray-800 mb-2">Chào mừng 👋</Text>
      <Text className="text-gray-500 mb-8 text-center">
        Vui lòng đăng nhập để tiếp tục sử dụng ứng dụng.
      </Text>
      
      <TouchableOpacity 
        className="bg-primary w-full p-4 rounded-2xl items-center shadow-md"
        onValueChange={login}
        onPress={login}
      >
        <Text className="text-white font-semibold text-lg">Đăng nhập ngay</Text>
      </TouchableOpacity>
    </View>
  );
}