import React from 'react';
import { Tabs, useRouter } from 'expo-router';
import { useClientOnlyValue } from '@/hooks/use-client-only-value';
import { HomeIcon } from '@/components/icons/home-icon';
import colors from '@/constants/colors';
import { ChatIcon } from '@/components/icons/chat-icon';
import { UserIcon } from '@/components/icons/user-icon';
import { PostAdIcon } from '@/components/icons/post-ad-icon';
import { Icon } from '@/components/ui/icon';
import { View } from '@/components/ui/themed';
import { useTranslation } from 'react-i18next';

export default function EmployerTabLayout() {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.brand,
        headerShown: useClientOnlyValue(false, true),
        headerStyle: { backgroundColor: colors.brand },
        headerTintColor: colors.white,
      }}>
      <Tabs.Screen
        name="employer-index"
        options={{
          title: t('findCandidate'),
          tabBarIcon: ({ focused, color }) => (<HomeIcon color={color} isActive={focused} />)
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: t('chat'),
          tabBarIcon: ({ color }) => <ChatIcon color={color} />,
        }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            router.push('/chat');
          },
        }}
      />
      <Tabs.Screen
        name="post-ad"
        options={{
          title: t('postAd'),
          tabBarIcon: ({ color }) => (
            <View style={{
              position: 'absolute',
              bottom: 5,
              height: 42,
              width: 42,
              borderRadius: 30,
              backgroundColor: '#fff',
              justifyContent: 'center',
              alignItems: 'center',
              elevation: 5, // Đổ bóng Android
              shadowColor: '#000', // Đổ bóng iOS
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.3,
            }}>
              <PostAdIcon color={colors.brand} width={32} height={32} />
            </View>),
        }}
      />
      <Tabs.Screen
        name="post-list"
        options={{
          title: t('postManage'),
          tabBarIcon: ({ color }) => <Icon name="NotepadText" color={color} strokeWidth={1.8} />,
        }}
      />
      <Tabs.Screen
        name="employer-profile"
        options={{
          title: t('account'),
          tabBarIcon: ({ focused, color }) => <UserIcon color={color} isActive={focused} />,
        }}
      />
    </Tabs>
  );
}
