import "@/global.css";
import '@/i18n';
import 'react-native-gesture-handler';
import 'react-native-reanimated';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { AuthGuard } from '@/components/auth-guard';
import { createQueryClient } from '@/lib/utils/create-query-client';
import { useAuthStore } from '@/store/use-auth-store';
import { useShallow } from 'zustand/react/shallow';
import { Header } from '@/components/layout/header';
import { getDeviceInfo } from '@/lib/utils/device-info';
import useAppUpdate from '@/hooks/use-app-update';
import { userService } from '@/services/user-service';
import { StatusBar } from "expo-status-bar";
import { ToastProvider } from '@/components/ui/toast';
import * as Notifications from 'expo-notifications';
import { Alert, Linking } from 'react-native';
import { useComingSoonNotificationStore } from '@/store/use-coming-soon-notification-store';
import { NotificationPermissionModal } from '@/components/ui/notification-permission-modal';

export {
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(jobseeker)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);


  // useEffect(() => {
  //   i18n.on('loaded', () => {
  //     console.log('loaded')
  //     setIsReady(true);
  //     SplashScreen.hideAsync();
  //   });
  // }, []);

  // if (!isReady) return null;

  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

const renderHeader = ({ options }: { options: { title?: string } }) => (
  <Header title={options.title as string} />
);

function RootLayoutNav() {
  const [queryClient] = React.useState(createQueryClient);
  const [isNotificationPromptVisible, setIsNotificationPromptVisible] = useState(false);
  const [isNotificationStoreHydrated, setIsNotificationStoreHydrated] = useState(
    useComingSoonNotificationStore.persist.hasHydrated(),
  );
  const initialize = useAuthStore((s) => s.initialize);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const user = useAuthStore(useShallow((s) => s.user));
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
    initialize();
  }, [initialize]);

  useEffect(() => {
    // Chờ store hydrate xong mới đăng ký — tránh gọi 2 lần (lúc null + lúc có user)
    if (!isInitialized) return;
    const register = async () => {
      try {
        const deviceInfo = await getDeviceInfo();
        // Set user_id nếu đã đăng nhập, anonymous vẫn đăng ký để nhận push token
        if (user) deviceInfo.user_id = Number(user.id ?? user.user_id ?? 0);
        await userService.registerDevice(deviceInfo);
      } catch (e) {
        if (__DEV__) console.warn('registerDevice failed:', e);
      }
    };
    register();
  }, [isInitialized, user?.id ?? user?.user_id]);

  useAppUpdate();

  useEffect(() => {
    const unsubscribe = useComingSoonNotificationStore.persist.onFinishHydration(() => {
      setIsNotificationStoreHydrated(true);
    });
    setIsNotificationStoreHydrated(useComingSoonNotificationStore.persist.hasHydrated());
    return unsubscribe;
  }, []);

  const requestNotificationPermission = React.useCallback(async (allowProvisional = false) => {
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

  const handleInitialPermissionAllow = React.useCallback(async () => {
    setIsNotificationPromptVisible(false);
    const isGranted = await requestNotificationPermission(false);
    setHasHandledInitialPermissionPrompt(true);
    if (isGranted) {
      setAllFeatureNotificationSubscribed(true);
    }
  }, [requestNotificationPermission, setAllFeatureNotificationSubscribed, setHasHandledInitialPermissionPrompt]);

  const handleInitialPermissionAllowScheduledSummary = React.useCallback(async () => {
    setIsNotificationPromptVisible(false);
    const isGranted = await requestNotificationPermission(true);
    setHasHandledInitialPermissionPrompt(true);
    if (isGranted) {
      setAllFeatureNotificationSubscribed(true);
    }
  }, [requestNotificationPermission, setAllFeatureNotificationSubscribed, setHasHandledInitialPermissionPrompt]);

  const handleInitialPermissionDeny = React.useCallback(() => {
    setIsNotificationPromptVisible(false);
    setHasHandledInitialPermissionPrompt(true);
  }, [setHasHandledInitialPermissionPrompt]);

  return (
    <GestureHandlerRootView className="flex-1">
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <AuthGuard>
            <StatusBar style="light" />
            <Stack
              screenOptions={{
                headerShown: false,
                animation: 'default',        // 👈 iOS native
                gestureEnabled: true,         // 👈 swipe back
                fullScreenGestureEnabled: false, // 👈 swipe back from edge
                headerStyle: stackHeaderStyle,
                headerTintColor: '#fff',
                header: renderHeader,
              }}
            >
              <Stack.Screen
                name="(modals)"
                options={{
                  presentation: 'modal',
                  headerShown: false,
                  animation: 'slide_from_bottom',
                  gestureEnabled: true
                }}
              />
              <Stack.Screen
                name="(jobseeker)"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="jobs"
                options={{
                  headerShown: false
                }}
              />
            </Stack>
            <ToastProvider />
          </AuthGuard>
        </QueryClientProvider >
        <NotificationPermissionModal
          visible={isNotificationPromptVisible}
          onAllow={handleInitialPermissionAllow}
          onAllowScheduledSummary={handleInitialPermissionAllowScheduledSummary}
          onDeny={handleInitialPermissionDeny}
          onRequestClose={handleInitialPermissionDeny}
        />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const stackHeaderStyle = {
  backgroundColor: '#084ab9'
};
