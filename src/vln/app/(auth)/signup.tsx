import React from 'react';
import { View, Text } from '@/components/ui/themed';
import { Stack } from 'expo-router';

export default function SignupScreen() {
  return (
    <>
      <Stack.Screen
        options={{
          title: 'Đăng ký',
          headerBackButtonDisplayMode: 'minimal',
        }}
      />

      <View className="flex-1 justify-center items-center bg-white px-6">
        <Text className="text-3xl font-bold text-gray-800 mb-2">Chào mừng 👋</Text>
        <Text size='lg'>
          Vui lòng đăng nhập để tiếp tục sử dụng ứng dụng.
        </Text>

        {/* <TouchableOpacity 
        className="bg-primary w-full p-4 rounded-2xl items-center shadow-md"
        onValueChange={login}
        onPress={() => login('token', 'refreshToken', {})}
      >
        <Text className="text-white font-semibold text-lg">Đăng nhập ngay</Text>
      </TouchableOpacity> */}
      </View>
    </>
  );
}