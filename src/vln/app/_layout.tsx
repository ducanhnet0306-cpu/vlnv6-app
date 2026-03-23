import "@/global.css";
import '@/i18n';
import 'react-native-gesture-handler';
import 'react-native-reanimated';
import React, { useEffect } from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useFonts } from 'expo-font';
import { Stack, ErrorBoundary } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from "expo-status-bar";

import { AuthGuard } from '@/components/auth-guard';
import { Header } from '@/components/layout/header';
import { ToastProvider } from '@/components/ui/toast';
import { NotificationPermissionModal } from '@/components/ui/notification-permission-modal';

import { createQueryClient } from '@/lib/utils/create-query-client';
import { useAuthStore } from '@/store/use-auth-store';
import useAppUpdate from '@/hooks/use-app-update';
import { useNotificationPermissions } from '@/hooks/use-notification-permissions';
import { useDeviceRegistration } from '@/hooks/use-device-registration';

export { ErrorBoundary };

export const unstable_settings = {
  initialRouteName: '(jobseeker)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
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
  const initialize = useAuthStore((s) => s.initialize);
  
  const {
    isNotificationPromptVisible,
    handleInitialPermissionAllow,
    handleInitialPermissionAllowScheduledSummary,
    handleInitialPermissionDeny,
  } = useNotificationPermissions();

  useDeviceRegistration();
  useAppUpdate();

  useEffect(() => {
    initialize();
  }, [initialize]);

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
