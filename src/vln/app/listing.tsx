import React from 'react';
import { View, Text } from '@/components/ui/themed';
import { Screen } from '@/components/ui/screen';
import { Header } from '@/components/layout/header';

export default function JobListingScreen() {
  return (
    <Screen headerShown={false}>
      <Header title="Danh sách việc làm" />
      <View className="flex-1 items-center justify-center">
        <Text>Màn hình danh sách việc làm (Đang phát triển)</Text>
      </View>
    </Screen>
  );
}
