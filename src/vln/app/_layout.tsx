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
import { CustomSplashScreen } from '@/components/splash-screen';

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

  const [loaded, error] = useFonts({
    ...FontAwesome.font,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    // Hide native splash immediately — our custom splash takes over
    SplashScreen.hideAsync();

    // Max splash time: 500ms, không chờ font lâu hơn
    const timer = setTimeout(() => setIsReady(true), 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (loaded) {
      setIsReady(true);
    }
  }, [loaded]);

  if (!isReady) {
    return <CustomSplashScreen />;
  }

  return <RootLayoutNav />;
}

const renderHeader = ({ options }: { options: { title?: string } }) => (
  <Header title={options.title as string} />
);

function RootLayoutNav() {
  const [queryClient] = React.useState(createQueryClient);
  const initialize = useAuthStore((s) => s.initialize);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const user = useAuthStore(useShallow((s) => s.user));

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
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const stackHeaderStyle = {
  backgroundColor: '#084ab9'
};