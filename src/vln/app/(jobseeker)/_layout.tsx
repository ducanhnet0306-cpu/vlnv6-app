import { HomeIcon } from '@/components/icons/home-icon';
import { UserIcon } from '@/components/icons/user-icon';
import { Icon } from '@/components/ui/icon';
import colors from '@/constants/colors';
import { useClientOnlyValue } from '@/hooks/use-client-only-value';
import { Tabs } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function JobseekerTabLayout() {
  const { t } = useTranslation('common');
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        // màu của text/icon khi tab được chọn
        tabBarActiveTintColor: colors.brand,
        // màu của text/icon khi tab chưa chọn
        tabBarInactiveTintColor: colors.text.main,
        headerShown: useClientOnlyValue(false, true),
        headerStyle: headerStyle,
        headerTintColor: colors.white,
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopWidth: 1,
          borderTopColor: '#e3e3e5',
          height: 60 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('findJob'),
          tabBarIcon: ({ focused, color }) => (<HomeIcon color={color} isActive={focused} />),
        }}
      />
      <Tabs.Screen
        name="notification"
        options={{
          title: 'Thông báo',
          headerShown: false,
          tabBarIcon: ({ color }) => <Icon name="Bell" size={24} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="jobseeker-chat"
        options={{
          title: 'Tin nhắn',
          headerShown: false,
          tabBarIcon: ({ color }) => <Icon name="MessageCircleMore" size={24} color={color} strokeWidth={2}/>,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'Cá nhân',
          headerShown: false,
          tabBarIcon: ({ focused, color }) => (
            <UserIcon color={color} isActive={focused} />
          ),
        }}
      />
    </Tabs>
  );
}

const headerStyle = {
  backgroundColor: colors.brand,
};
