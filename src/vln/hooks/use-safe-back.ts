import { useCallback, useEffect } from 'react';
import { BackHandler, Platform } from 'react-native';
import { RelativePathString, useNavigation, useRouter } from 'expo-router';

type UseSafeBackOptions = {
  href?: RelativePathString | '/' | '/(jobseeker)' | '/(employer)/employer-index';
  enableHardwareBack?: boolean;
};

export function useSafeBack({
  href = '/',
  enableHardwareBack = false,
}: UseSafeBackOptions = {}) {
  const navigation = useNavigation();
  const router = useRouter();

  const canGoBack = navigation.canGoBack();

  const goBack = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      router.replace(href);
    }
  }, [navigation, router, href]);

  // ✅ Android hardware back
  useEffect(() => {
    if (!enableHardwareBack || Platform.OS !== 'android') return;

    const sub = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        goBack();
        return true;
      }
    );

    return () => sub.remove();
  }, [enableHardwareBack, goBack]);

  return {
    goBack,
    canGoBack,
  };
}
