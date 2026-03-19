import React, { useMemo } from 'react';
import { TouchableOpacity } from 'react-native';
import { View, Text } from '@/components/ui/themed';
import { useAuthStore } from '@/store/use-auth-store';
import { useRouter } from 'expo-router';
import { useShallow } from 'zustand/react/shallow';
import { useGetSelfProfile } from '@/hooks/services/use-user-service';

export default function AccountScreen() {
  const router = useRouter();
  const { user, logout, isAuthenticated } = useAuthStore(useShallow((state) => ({
    user: state.user,
    logout: state.logout,
    isAuthenticated: state.isAuthenticated,
  })));
  const { data: selfProfile } = useGetSelfProfile();

  const accountName = useMemo(() => {
    const profileFullName = selfProfile?.full_name?.trim();
    if (profileFullName) return profileFullName;
    if (typeof user === 'string') return user;
    return user?.full_name || user?.name || user?.username || user?.phone || user?.email || 'Tài khoản';
  }, [selfProfile?.full_name, user]);

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };
  const handleLogin = () => {
    router.replace('/(auth)/login');
  };

  return (
    <View className="flex-1 bg-white px-5 justify-center">
      <View className="rounded-2xl border border-[#e3e3e5] p-5 gap-2">
        <Text className="text-2xl font-bold text-[#111111]">Welcome</Text>
        <Text className="text-base text-[#333333]">{accountName}</Text>
      </View>
      <View className="mt-5">
        {isAuthenticated ? (
          <TouchableOpacity
            className="h-[40px] w-full items-center justify-center rounded-full bg-primary"
            activeOpacity={0.85}
            onPress={handleLogout}
          >
            <Text className="text-[14px] font-bold text-white">Đăng xuất</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            className="h-[40px] w-full items-center justify-center rounded-full bg-primary"
            activeOpacity={0.85}
            onPress={handleLogin}
          >
            <Text className="text-[14px] font-bold text-white">Đăng nhập</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
