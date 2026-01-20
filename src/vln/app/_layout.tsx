import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import 'react-native-reanimated';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { AuthGuard } from '@/components/auth-guard';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { createQueryClient } from '@/lib/utils/create-query-client';
import { useAuthStore } from '@/store/use-auth-store';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  initialRouteName: '(jobseeker)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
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

function RootLayoutNav() {
  const [queryClient] = React.useState(createQueryClient);
  const colorScheme = useColorScheme();
  const { user, role } = useAuthStore();
  console.log('User role in RootLayoutNav:', role);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <QueryClientProvider client={queryClient}>
        <AuthGuard>
          <Stack screenOptions={{ headerShown: true }}>
            {role === 'employer' ? (
              <Stack.Screen name="(employer)" options={{ headerShown: false }}/>
            ) : (
              <Stack.Screen name="(jobseeker)" options={{ headerShown: false }} />
            )}
            <Stack.Screen name="jobs" options={{ headerShown: false }} />
            <Stack.Screen name="(auth)" options={{ presentation: 'modal' }} />
            <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
            <Stack.Screen name="chat" options={{ headerShown: true }} />
            <Stack.Screen name="dashboard" options={{ headerShown: true }} />
            <Stack.Screen name="profile" options={{ headerShown: true }} />
          </Stack>
        </AuthGuard>
      </QueryClientProvider>
    </ThemeProvider>
  );
}