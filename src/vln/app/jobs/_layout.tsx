import React from 'react';
import { Tabs } from 'expo-router';
import colors from '@/constants/colors';
import { useTranslation } from 'react-i18next';
import { HomeIcon } from '@/components/icons/home-icon';
import { ChatIcon } from '@/components/icons/chat-icon';
import { UserIcon } from '@/components/icons/user-icon';
import { Icon } from '@/components/ui/icon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function JobsLayout() {
  const { t } = useTranslation('common');
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.brand,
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
          tabBarIcon: ({ color }) => <Icon name="Bell" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: 'Tin nhắn',
          tabBarIcon: ({ color }) => <ChatIcon width={24} height={24} color={color} />,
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

