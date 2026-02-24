import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useAuthStore } from '@/store/use-auth-store';
import { Link, Stack } from 'expo-router';
import Button from '@/components/ui/button';
import { useShallow } from 'zustand/react/shallow';

export default function LoginScreen() {
  const { login } = useAuthStore(useShallow((state) => ({
    login: state.login,
  })));

  const handleLoginEmployer = () => {
    login('token', 'refreshToken', { id: 1, name: 'John Doe' }, 'employer');
  };

  const handleLoginJobseeker = () => {
    login('token', 'refreshToken', { id: 1, name: 'John Doe' }, 'jobseeker');
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Đăng nhập', presentation: 'modal' }} />

      <View className="flex-1 justify-center items-center bg-white px-6">
        <Text className="text-3xl font-bold text-gray-800 mb-2">Chào mừng 👋</Text>
        <Text className="text-gray-500 mb-8 text-center">
          Vui lòng đăng nhập để tiếp tục sử dụng ứng dụng.
        </Text>

        <Button
          variant='primary'
          title='Đăng nhập - Employer'
          size='lg'
          full={true}
          onPress={handleLoginEmployer}
        />
        <Button
          variant='primary'
          title='Đăng nhập - Jobseeker'
          size='lg'
          full={true}
          onPress={handleLoginJobseeker}
          className='m-10'
        />

        <View>
          <Link
            href="/signup">
            <Text>
              Đăng ký tài khoản mới
            </Text>
          </Link>
        </View>
      </View>
    </>
  );
}