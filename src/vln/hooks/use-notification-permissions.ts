import { useState, useEffect, useCallback } from 'react';
import { Alert, Linking } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useComingSoonNotificationStore } from '@/store/use-coming-soon-notification-store';
import { useShallow } from 'zustand/react/shallow';

export function useNotificationPermissions() {
  const [isNotificationPromptVisible, setIsNotificationPromptVisible] = useState(false);
  const [isNotificationStoreHydrated, setIsNotificationStoreHydrated] = useState(
    useComingSoonNotificationStore.persist.hasHydrated(),
  );

  const {
    hasHandledInitialPermissionPrompt,
    setHasHandledInitialPermissionPrompt,
    setAllFeatureNotificationSubscribed,
  } = useComingSoonNotificationStore(useShallow((state) => ({
    hasHandledInitialPermissionPrompt: state.hasHandledInitialPermissionPrompt,
    setHasHandledInitialPermissionPrompt: state.setHasHandledInitialPermissionPrompt,
    setAllFeatureNotificationSubscribed: state.setAllFeatureNotificationSubscribed,
  })));

  useEffect(() => {
    const unsubscribe = useComingSoonNotificationStore.persist.onFinishHydration(() => {
      setIsNotificationStoreHydrated(true);
    });
    setIsNotificationStoreHydrated(useComingSoonNotificationStore.persist.hasHydrated());
    return unsubscribe;
  }, []);

  const requestNotificationPermission = useCallback(async (allowProvisional = false) => {
    let permissionResult = await Notifications.getPermissionsAsync();

    if (!permissionResult.granted) {
      permissionResult = await Notifications.requestPermissionsAsync(
        allowProvisional
          ? {
            ios: {
              allowAlert: true,
              allowBadge: true,
              allowSound: true,
              allowProvisional: true,
            },
          }
          : undefined,
      );
    }

    const isGranted =
      permissionResult.granted ||
      permissionResult.status === 'granted' ||
      permissionResult.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;

    if (!isGranted && permissionResult.canAskAgain === false) {
      Alert.alert(
        'Quyền thông báo đang bị tắt',
        'Vui lòng mở Cài đặt để cho phép nhận thông báo từ ứng dụng.',
        [
          { text: 'Để sau', style: 'cancel' },
          {
            text: 'Mở cài đặt',
            onPress: () => Linking.openSettings(),
          },
        ],
      );
    }

    return isGranted;
  }, []);

  useEffect(() => {
    if (!isNotificationStoreHydrated) return;
    if (hasHandledInitialPermissionPrompt) return;
    setIsNotificationPromptVisible(true);
  }, [hasHandledInitialPermissionPrompt, isNotificationStoreHydrated]);

  const handleInitialPermissionAllow = useCallback(async () => {
    setIsNotificationPromptVisible(false);
    const isGranted = await requestNotificationPermission(false);
    setHasHandledInitialPermissionPrompt(true);
    if (isGranted) {
      setAllFeatureNotificationSubscribed(true);
    }
  }, [requestNotificationPermission, setAllFeatureNotificationSubscribed, setHasHandledInitialPermissionPrompt]);

  const handleInitialPermissionAllowScheduledSummary = useCallback(async () => {
    setIsNotificationPromptVisible(false);
    const isGranted = await requestNotificationPermission(true);
    setHasHandledInitialPermissionPrompt(true);
    if (isGranted) {
      setAllFeatureNotificationSubscribed(true);
    }
  }, [requestNotificationPermission, setAllFeatureNotificationSubscribed, setHasHandledInitialPermissionPrompt]);

  const handleInitialPermissionDeny = useCallback(() => {
    setIsNotificationPromptVisible(false);
    setHasHandledInitialPermissionPrompt(true);
  }, [setHasHandledInitialPermissionPrompt]);

  return {
    isNotificationPromptVisible,
    handleInitialPermissionAllow,
    handleInitialPermissionAllowScheduledSummary,
    handleInitialPermissionDeny,
  };
}
