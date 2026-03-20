import { HomeIcon } from '@/components/icons/home-icon';
import { UserIcon } from '@/components/icons/user-icon';
import { Icon } from '@/components/ui/icon';
import colors from '@/constants/colors';
import { Stack, Tabs } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Bottom tabs bar
function JobsTabs() {
  const { t } = useTranslation('common');
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        // màu của text/icon khi tab được chọn
        tabBarActiveTintColor: colors.brand,
        // màu của text/icon khi tab chưa chọn
        tabBarInactiveTintColor: colors.text.main,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopWidth: 1,
          borderTopColor: colors.background.border,
          height: 60 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
        },
      }}
    >
      <Tabs.Screen
        name="[jobtype]"
        options={{
          title: 'Trang chủ',
          tabBarIcon: ({ focused, color }) => (
            <HomeIcon width={24} height={24} color={color} isActive={focused} />
          ),
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            navigation.navigate('(jobseeker)', { screen: 'index' });
          },
        })}
      />
      <Tabs.Screen
        name="notification"
        options={{
          title: 'Thông báo',
          tabBarIcon: ({ color }) => <Icon name="Bell" size={24} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: 'Tin nhắn',
          tabBarIcon: ({ color }) => <Icon name="MessageCircleMore" size={24} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'Cá nhân',
          tabBarIcon: ({ focused, color }) => (
            <UserIcon color={color} isActive={focused} />
          ),
        }}
      />
    </Tabs>
  );
}

// Stack bao ngoài — cho phép navigate đến các màn ngoài tabs (modal, detail...)
export default function JobsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="[jobtype]" />
      <Stack.Screen name="notification" />
      <Stack.Screen name="messages" />
      <Stack.Screen name="account" />
    </Stack>
  );
}

