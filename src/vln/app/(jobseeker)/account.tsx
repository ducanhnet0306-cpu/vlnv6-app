import React, { useCallback, useMemo, useState } from 'react';
import { TouchableOpacity } from 'react-native';
import { View, Text } from '@/components/ui/themed';
import { useAuthStore } from '@/store/use-auth-store';
import { useRouter } from 'expo-router';
import { useShallow } from 'zustand/react/shallow';
import { useGetSelfProfile } from '@/hooks/services/use-user-service';
import { useTranslation } from 'react-i18next';

export default function AccountScreen() {
  const { t } = useTranslation('account');
  const router = useRouter();
  const { user, logout, isAuthenticated } = useAuthStore(useShallow((state) => ({
    user: state.user,
    logout: state.logout,
    isAuthenticated: state.isAuthenticated,
  })));
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { data: selfProfile, isLoading, isError } = useGetSelfProfile();

  const accountName = useMemo(() => {
    const profileFullName = selfProfile?.full_name?.trim();
    if (profileFullName) return profileFullName;
    if (typeof user === 'string') return user;
    return user?.full_name || user?.name || user?.username || user?.phone || user?.email || t('defaultAccount');
  }, [selfProfile?.full_name, t, user]);

  const handleLogout = useCallback(async () => {
    if (isLoggingOut) return;
    try {
      setIsLoggingOut(true);
      await logout();
      router.replace('/(auth)/login');
    } finally {
      setIsLoggingOut(false);
    }
  }, [isLoggingOut, logout, router]);
  const handleLogin = useCallback(() => {
    router.replace('/(auth)/login');
  }, [router]);

  const actionLabel = isAuthenticated ? t('actionLogout') : t('actionLogin');
  const isActionDisabled = isLoggingOut;

  return (
    <View className="flex-1 bg-white px-xl justify-center">
      <View className="rounded-sz-lg border border-border p-xl gap-sm">
        <Text className="text-2xl font-bold text-text-main">{t('welcomeTitle')}</Text>
        {isLoading ? (
          <Text className="text-base text-text-subtle">{t('loadingProfile')}</Text>
        ) : (
          <Text className="text-base text-text-dark">{accountName}</Text>
        )}
        {isError ? (
          <Text className="text-sm text-status-dangerDeep">{t('profileError')}</Text>
        ) : null}
      </View>
      <View className="mt-xl">
        <TouchableOpacity
          className="h-sz-control-base w-full items-center justify-center rounded-sz-full bg-primary"
          activeOpacity={0.85}
          onPress={isAuthenticated ? handleLogout : handleLogin}
          disabled={isActionDisabled}
          style={isActionDisabled ? { opacity: 0.7 } : undefined}
        >
          <Text className="text-sm font-bold text-white">{isLoggingOut ? t('loggingOut') : actionLabel}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
