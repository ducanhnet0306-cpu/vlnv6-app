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
import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import { AnimatedSplash } from "@/components/layout/animated-splash";

export {
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(jobseeker)',
};

// Ngăn native splash tự ẩn.
// SplashScreen.preventAutoHideAsync().catch(() => { });

// Flag module-level: splash chỉ hiện đúng 1 lần dù RootLayout có re-mount.
let splashHasShown = false;

export default function RootLayout() {
  const [showCustomSplash, setShowCustomSplash] = useState(!splashHasShown);
  const fontsLoadedRef = useRef(false);

  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  useEffect(() => {
    SplashScreen.hide(); // ẩn ngay khi layout mount
  }, []);

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) fontsLoadedRef.current = true;
  }, [loaded]);

  // Ẩn native splash ngay khi JS chạy → chỉ còn AnimatedSplash custom hiện.
  // useEffect(() => {
  //   SplashScreen.hideAsync().catch(() => { });
  // }, []);

  const handleSplashFinish = useCallback(async () => {
    splashHasShown = true;
    // Đảm bảo fonts đã load trước khi render màn hình chính.
    if (!fontsLoadedRef.current) {
      await new Promise<void>((resolve) => {
        const timer = setInterval(() => {
          if (fontsLoadedRef.current) {
            clearInterval(timer);
            resolve();
          }
        }, 50);
      });
    }
    setShowCustomSplash(false);
  }, []);

  if (showCustomSplash) {
    return <AnimatedSplash onFinish={handleSplashFinish} />;
  }

  if (!loaded) return null;

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const [queryClient] = React.useState(createQueryClient);
  const { initialize, user } = useAuthStore(useShallow((state) => ({
    initialize: state.initialize,
    user: state.user,
  })));

  useEffect(() => {
    initialize();
  }, []);

  useEffect(() => {
    const register = async () => {
      const deviceInfo = await getDeviceInfo();
      if (user) deviceInfo.user_id = user.id;
      await userService.registerDevice(deviceInfo);
    };
    register();
  }, [user]);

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
                header: ({ options }) => (
                  <Header title={options.title as string} />
                )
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
          </AuthGuard>
          <ToastProvider />
        </QueryClientProvider >
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const stackHeaderStyle = {
  backgroundColor: '#084ab9'
};
