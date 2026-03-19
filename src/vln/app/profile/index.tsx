import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Text, View } from '@/components/ui/themed';
import { useAuthStore } from '@/store/use-auth-store';
import { Link, useRouter } from 'expo-router';
import colors from '@/constants/colors';
import { useShallow } from 'zustand/react/shallow';

export default function ProfileScreen() {
  const router = useRouter();
  const { isAuthenticated, switchRole, role, logout, user } = useAuthStore(useShallow((state) => ({
    isAuthenticated: state.isAuthenticated,
    switchRole: state.switchRole,
    role: state.role,
    logout: state.logout,
    user: state.user,
  })));

  const handleSwitchRole = () => {
    switchRole();
    if (role === 'employer') {
      router.replace('/(jobseeker)');
    } else {
      router.replace('/(employer)/employer-index');
    }
  }
  return (
    <View style={styles.container}>
      {isAuthenticated ? (
        <View style={styles.card}>
          <Text style={styles.welcomeTitle}>Xin chào</Text>
          <Text style={styles.welcomeSubtitle}>
            {user?.name || user?.email || user?.phone || 'Đăng nhập thành công'}
          </Text>
          <Link
            style={styles.helpLink}
            href="/(auth)/login"
            onPress={() => {
              logout();
            }}>
            <Text style={styles.logoutText} lightColor={colors.light.tint}>
              Đăng xuất
            </Text>
          </Link>
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.welcomeTitle}>Xin chào</Text>
          <Text style={styles.welcomeSubtitle}>Bạn chưa đăng nhập</Text>
          <Link
            style={styles.helpLink}
            href="/(auth)/login">
            <Text style={styles.logoutText} lightColor={colors.light.tint}>
              Đăng nhập
            </Text>
          </Link>
        </View>
      )}
      <Pressable onPress={() => handleSwitchRole()}>
        <Text style={styles.switchText} lightColor={colors.light.tint}>Chuyển vai trò</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#f7f8fa',
    paddingTop: 40,
    paddingHorizontal: 20,
  },
  helpLink: {
    paddingVertical: 15,
  },
  card: {
    width: '100%',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e6e8ec',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111111',
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
  },
  logoutText: {
    textAlign: 'center',
    color: '#084ab9',
    fontWeight: '600',
  },
  switchText: {
    textAlign: 'center',
    color: '#666666',
    marginTop: 16,
  },
});
