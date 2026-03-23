import React, { useCallback, useMemo, useState } from 'react';
import { Alert, Image, TouchableOpacity } from 'react-native';
import { View, Text } from '@/components/ui/themed';
import { useAuthStore } from '@/store/use-auth-store';
import { useRouter } from 'expo-router';
import { useShallow } from 'zustand/react/shallow';
import { useGetSelfProfile } from '@/hooks/services/use-user-service';
import { useTranslation } from 'react-i18next';
import { useFocusEffect } from '@react-navigation/native';
import { toast } from '@/components/ui/toast';
import colors from '@/constants/colors';

const DEFAULT_AVATAR = require('@/assets/images/default-logo-business.png');

export default function AccountScreen() {
  const { t } = useTranslation('account');
  const router = useRouter();
  const { user, role, logout, isAuthenticated } = useAuthStore(useShallow((state) => ({
    user: state.user,
    role: state.role,
    logout: state.logout,
    isAuthenticated: state.isAuthenticated,
  })));
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { data: selfProfile, isLoading, isFetching, isError, refetch } = useGetSelfProfile();

  useFocusEffect(
    useCallback(() => {
      if (isAuthenticated) {
        void refetch();
      }
    }, [isAuthenticated, refetch]),
  );

  const accountName = useMemo(() => {
    const profileFullName = selfProfile?.full_name?.trim();
    if (profileFullName) return profileFullName;
    if (typeof user === 'string') return user;
    return user?.full_name || user?.name || user?.username || user?.phone || user?.email || t('defaultAccount');
  }, [selfProfile?.full_name, t, user]);

  const contact = useMemo(() => {
    if (selfProfile?.phone) return selfProfile.phone;
    if (selfProfile?.email) return selfProfile.email;
    if (typeof user === 'string') return '';
    return user?.phone || user?.email || '';
  }, [selfProfile?.email, selfProfile?.phone, user]);

  const roleLabel = useMemo(() => {
    if (role === 'employer') return t('roleEmployer');
    if (role === 'jobseeker') return t('roleJobseeker');
    return t('roleGuest');
  }, [role, t]);

  const accountIdLabel = useMemo(() => {
    const id = selfProfile?.user_id;
    if (typeof id === 'number') return `#${id}`;
    return t('unknownId');
  }, [selfProfile?.user_id, t]);

  const verificationLabel = useMemo(() => {
    if (selfProfile?.process_state_name) {
      return selfProfile.process_state_name;
    }
    if (selfProfile?.publish === true || selfProfile?.is_ready === true) {
      return t('statusVerified');
    }
    if (selfProfile?.publish === false || selfProfile?.is_ready === false) {
      return t('statusPending');
    }
    return t('statusUnknown');
  }, [selfProfile?.is_ready, selfProfile?.process_state_name, selfProfile?.publish, t]);

  const handleLogout = useCallback(async () => {
    if (isLoggingOut) return;
    try {
      setIsLoggingOut(true);
      await logout();
      router.replace('/(auth)/login');
    } catch {
      toast.error(t('logoutError'));
    } finally {
      setIsLoggingOut(false);
    }
  }, [isLoggingOut, logout, router, t]);
  const handleLogin = useCallback(() => {
    router.replace('/(auth)/login');
  }, [router]);

  const handleActionPress = useCallback(() => {
    if (!isAuthenticated) {
      handleLogin();
      return;
    }
    Alert.alert(
      t('confirmLogoutTitle'),
      t('confirmLogoutMessage'),
      [
        { text: t('cancel'), style: 'cancel' },
        { text: t('confirmLogout'), style: 'destructive', onPress: () => { void handleLogout(); } },
      ],
    );
  }, [handleLogin, handleLogout, isAuthenticated, t]);

  const actionLabel = isAuthenticated ? t('actionLogout') : t('actionLogin');
  const isActionDisabled = isLoggingOut || isFetching;
  const avatarSource = selfProfile?.avatar ? { uri: selfProfile.avatar } : DEFAULT_AVATAR;

  const dynamicStyles = useMemo(() => {
    return {
      actionButton: isActionDisabled ? { opacity: 0.7 } : undefined,
    };
  }, [isActionDisabled]);

  return (
    <View className="flex-1 bg-white px-xl justify-center">
      <View className="rounded-sz-lg border border-border p-xl gap-sm">
        <Text className="text-2xl font-bold text-text-main">{t('welcomeTitle')}</Text>
        {isLoading ? (
          <Text className="text-base text-text-subtle">{t('loadingProfile')}</Text>
        ) : (
          <View className="gap-xs">
            <Text className="text-base text-text-dark">{accountName}</Text>
            <Text className="text-sm text-text-subtle">{roleLabel}</Text>
            {contact ? <Text className="text-sm text-text-subtle">{contact}</Text> : null}
            {isFetching ? <Text className="text-xs text-text-subtle">{t('syncingProfile')}</Text> : null}
          </View>
        )}
        {isAuthenticated ? (
          <View className="mt-md rounded-sz-md border border-border p-md bg-background-band">
            <View className="flex-row items-center gap-md">
              <Image
                source={avatarSource}
                className="sz-image-base rounded-full border border-background-border"
                defaultSource={DEFAULT_AVATAR}
              />
              <View className="flex-1 gap-1">
                <Text className="text-sm text-text-subtle">{t('accountId')}</Text>
                <Text className="text-sm font-semibold text-text-main">{accountIdLabel}</Text>
              </View>
            </View>
            <View className="mt-sm">
              <Text className="text-sm text-text-subtle">{t('verificationStatus')}</Text>
              <Text className="text-sm font-semibold text-text-main">{verificationLabel}</Text>
            </View>
          </View>
        ) : null}
        {isError ? (
          <Text className="text-sm text-status-dangerDeep">{t('profileError')}</Text>
        ) : null}
      </View>
      <View className="mt-xl">
        <TouchableOpacity
          className="h-sz-control-base w-full items-center justify-center rounded-sz-full bg-primary"
          activeOpacity={0.85}
          onPress={handleActionPress}
          disabled={isActionDisabled}
          style={dynamicStyles.actionButton}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
        >
          <Text className="text-sm font-bold text-white">{isLoggingOut ? t('loggingOut') : actionLabel}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
