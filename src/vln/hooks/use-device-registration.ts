import { useEffect } from 'react';
import { getDeviceInfo } from '@/lib/utils/device-info';
import { userService } from '@/services/user-service';
import { useAuthStore } from '@/store/use-auth-store';
import { useShallow } from 'zustand/react/shallow';

export function useDeviceRegistration() {
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const user = useAuthStore(useShallow((s) => s.user));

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
}
