import React from 'react';
import { Stack, useRouter } from 'expo-router';
import { HeaderBackButton, Text } from '@react-navigation/elements';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ListingLayout() {
  const router = useRouter();
  return (
    <Stack
      screenOptions={{
        // 1. Luôn hiển thị Header để có nút Back quay về Tab chính
        //headerShown: true,
        headerStyle: { backgroundColor: '#FF8C00' }, // Màu cam Muaban
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
        
        // 2. Hiệu ứng chuyển cảnh (Nên chọn slide_from_right cho cảm giác Native)
        animation: 'slide_from_right',
        
        // 3. Tùy chỉnh nút quay lại (Bắt buộc phải có để về lại Home)
        headerBackTitle: 'Trang chủ', 
        // headerLeft: (props) => (
        //   <HeaderBackButton 
        //     {...props} 
        //     onPress={() => router.replace('/(jobseeker)')} // Quay về Tab Home
        //   />
        // ),
      }}
    >
      <Stack.Screen 
        name="[jobtype]/index" 
        options={{ title: 'Tìm việc làm',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons  name="arrow-back" size={24} color="black" />
            </TouchableOpacity>
          ),
        }} 
      />
      <Stack.Screen 
        name="[jobtype]/[detail]" 
        options={{ title: 'Chi tiết' }} 
      />
    </Stack>
  );
}