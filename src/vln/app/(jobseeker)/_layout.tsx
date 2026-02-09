import React from 'react';
import { Tabs, useRouter } from 'expo-router';
import colors from '@/constants/colors';
import { useClientOnlyValue } from '@/hooks/use-client-only-value';
import { useTranslation } from 'react-i18next';
import { HomeIcon } from '@/components/icons/home-icon';
import { ChatIcon } from '@/components/icons/chat-icon';
import { UserIcon } from '@/components/icons/user-icon';
import { HeartIcon } from '@/components/icons/heart-icon';
import { CVIcon } from '@/components/icons/cv-icon';


export default function JobseekerTabLayout() {
  const { t } = useTranslation('common');
  const router = useRouter();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.brand,
        headerShown: useClientOnlyValue(false, true),
        headerStyle: headerStyle,
        headerTintColor: colors.white,
        // headerBackground: () => (
        //   <LinearGradient
        //     colors={[colors.brand, colors.white]}
        //     className="flex-1"
        //     start={{ x: 0, y: 0 }}
        //     end={{ x: 0, y: 1 }}
        //   />
        // )
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('findJob'),
          tabBarIcon: ({ focused, color }) => (<HomeIcon color={color} isActive={focused} />),
        }}
      />
      <Tabs.Screen
        name="jobseeker-chat"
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
        name="cv"
        options={{
          title: t('cv'),
          tabBarIcon: ({ focused, color }) => <CVIcon color={color} isActive={focused} />,
        }}
      />
      <Tabs.Screen
        name="favorite"
        options={{
          title: t('favorite'),
          tabBarIcon: ({ focused, color }) => <HeartIcon color={color} isActive={focused} />,
        }}
      />
      <Tabs.Screen
        name="jobseeker-profile"
        options={{
          title: t('account'),
          tabBarIcon: ({ focused, color }) => <UserIcon color={color} isActive={focused} />,
        }}
      />
    </Tabs>
  );
}

const headerStyle = {
  backgroundColor: colors.brand
};
