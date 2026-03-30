import "@/global.css";
import '@/i18n';
import 'react-native-gesture-handler';
import 'react-native-reanimated';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useFonts } from 'expo-font';
import { Stack, ErrorBoundary } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from "expo-status-bar";
import { AuthGuard } from '@/components/auth-guard';
import { Header } from '@/components/layout/header';
import { ToastProvider } from '@/components/ui/toast';
import { NotificationPermissionModal } from '@/components/ui/notification-permission-modal';
import { createQueryClient } from '@/lib/utils/create-query-client';
import { useAuthStore } from '@/store/use-auth-store';
import useAppUpdate from '@/hooks/use-app-update';
import { userService } from '@/services/user-service';
import { SplashScreen as AppSplashScreen } from '@/components/ui/splash-screen';
import { useNotificationPermissions } from '@/hooks/use-notification-permissions';
import { useDeviceRegistration } from '@/hooks/use-device-registration';
import { getDeviceInfo } from "@/lib/utils/device-info";

export { ErrorBoundary };

export const unstable_settings = {
  initialRouteName: '(jobseeker)',
};

// Tắt animation fade-out của native splash.
SplashScreen.setOptions({ duration: 0, fade: false });
// Giữ native splash cho đến khi ta chủ động ẩn trong useEffect.
SplashScreen.preventAutoHideAsync();

// ─────────────────────────────────────────────────────────────────────────────
// FontLoader
// ─────────────────────────────────────────────────────────────────────────────
function FontLoader({ onLoaded }: { onLoaded: () => void }) {
  const [loaded, error] = useFonts({
    ...FontAwesome.font,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) onLoaded();
  }, [loaded]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// SplashGate
// Bọc AppSplashScreen trong React.memo + nhận callback từ useRef (stable ref)
// → prop không bao giờ thay đổi → React.memo chặn hoàn toàn mọi re-render.
//
// Đây là điểm duy nhất gọi SplashScreen.hideAsync() để native splash biến mất
// đúng lúc custom splash tiếp quản, không bị flash trắng.
// ─────────────────────────────────────────────────────────────────────────────
const SplashGate = React.memo(function SplashGate({
  onReady,
}: {
  onReady: () => void;
}) {
  // Ẩn native splash ngay frame đầu tiên — custom splash tiếp quản.
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return <AppSplashScreen onReady={onReady} />;
});

// ─────────────────────────────────────────────────────────────────────────────
// RootLayout
// Chỉ quản lý "cổng vào" app. Không có bất kỳ state thay đổi nào
// được truyền xuống SplashGate trong suốt thời gian splash hiển thị.
//
// Flow:
//   native splash → SplashGate (custom splash animation) → RootLayoutNav
//                        └── FontLoader (load ngầm, render null)
// ─────────────────────────────────────────────────────────────────────────────
export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);

  // Dùng ref để theo dõi trạng thái mà không trigger re-render.
  const splashDoneRef = useRef(false);
  const fontLoadedRef = useRef(false);

  // checkReady ổn định tuyệt đối (không tạo lại qua mọi render).
  const checkReady = useRef(() => {
    if (splashDoneRef.current && fontLoadedRef.current) {
      setIsReady(true);
    }
  }).current;

  // Stable callbacks — được tạo 1 lần duy nhất từ useRef, không bao giờ thay đổi.
  // Đây là lý do React.memo trên SplashGate hoạt động hiệu quả.
  const handleSplashReady = useRef(() => {
    splashDoneRef.current = true;
    checkReady();
  }).current;

  const handleFontLoaded = useRef(() => {
    fontLoadedRef.current = true;
    checkReady();
  }).current;

  if (!isReady) {
    return (
      <>
        {/*
          FontLoader: render null, load font ngầm trong khi splash đang chạy.
          Khi font ready → handleFontLoaded → checkReady.
        */}
        <FontLoader onLoaded={handleFontLoaded} />

        {/*
          SplashGate: nhận prop ổn định (ref-based callback).
          React.memo đảm bảo AppSplashScreen KHÔNG bao giờ re-render
          dù RootLayout re-render bất kỳ lý do gì.
          Khi animation xong → handleSplashReady → checkReady.
        */}
        <SplashGate onReady={handleSplashReady} />
      </>
    );
  }

  return <RootLayoutNav />;
}

// ─────────────────────────────────────────────────────────────────────────────
// RootLayoutNav
// Chỉ được mount sau khi splash xong VÀ font đã load.
// Toàn bộ business logic (auth, notification, device registration) nằm ở đây,
// hoàn toàn tách biệt khỏi splash flow.
// ─────────────────────────────────────────────────────────────────────────────
function RootLayoutNav() {
  const [queryClient] = React.useState(createQueryClient);
  const initialize = useAuthStore((s) => s.initialize);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const user = useAuthStore((s) => s.user);

  // Trì hoãn hiển thị modal sau khi app đã ổn định sau splash.
  const [canShowNotification, setCanShowNotification] = useState(false);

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

  // Chỉ cho phép hiển thị notification modal sau 600ms để tránh chồng lên splash.
  useEffect(() => {
    const timer = setTimeout(() => setCanShowNotification(true), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Chờ store hydrate xong mới đăng ký — tránh gọi 2 lần (lúc null + lúc có user).
    if (!isInitialized) return;
    const register = async () => {
      try {
        const deviceInfo = await getDeviceInfo();
        // Gán user_id nếu đã đăng nhập, anonymous vẫn đăng ký để nhận push token.
        if (user) deviceInfo.user_id = Number(user.id ?? user.user_id ?? 0);
        await userService.registerDevice(deviceInfo);
      } catch { }
    };
    register();
  }, [isInitialized, user?.id ?? user?.user_id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <GestureHandlerRootView className="flex-1">
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <AuthGuard>
            <StatusBar style="light" />
            <Stack
              screenOptions={{
                headerShown: false,
                animation: 'default',             // Animation mặc định của iOS.
                gestureEnabled: true,             // Cho phép vuốt để quay lại.
                fullScreenGestureEnabled: false,  // Không cho phép vuốt toàn màn hình.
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
                  gestureEnabled: true,
                }}
              />
              <Stack.Screen
                name="(jobseeker)"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="jobs"
                options={{ headerShown: false }}
              />
            </Stack>
            <ToastProvider />
          </AuthGuard>
        </QueryClientProvider>
        <NotificationPermissionModal
          visible={isNotificationPromptVisible && canShowNotification}
          onAllow={handleInitialPermissionAllow}
          onAllowScheduledSummary={handleInitialPermissionAllowScheduledSummary}
          onDeny={handleInitialPermissionDeny}
          onRequestClose={handleInitialPermissionDeny}
        />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
const stackHeaderStyle = {
  backgroundColor: '#084ab9',
};

const renderHeader = ({ options }: { options: { title?: string } }) => (
  <Header title={options.title as string} />
);