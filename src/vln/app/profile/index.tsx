import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Text, View } from '@/components/ui/themed';
import { useAuthStore } from '@/store/use-auth-store';
import { Link, useRouter } from 'expo-router';
import colors from '@/constants/colors';
import { useShallow } from 'zustand/react/shallow';

export default function ProfileScreen() {
  const router = useRouter();
  const { isAuthenticated, switchRole, role, logout } = useAuthStore(useShallow((state) => ({
    isAuthenticated: state.isAuthenticated,
    switchRole: state.switchRole,
    role: state.role,
    logout: state.logout,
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
      <Text style={styles.title}>Tài khoản</Text>
      <View style={styles.separator} lightColor="#eee" darkColor="rgba(255,255,255,0.1)" />
      {isAuthenticated ? (
        <View>
          <Link
            style={styles.helpLink}
            href="/(auth)/login"
            onPress={() => {
              logout();
            }}>
            <Text style={styles.helpLinkText} lightColor={colors.light.tint}>
              Đăng xuất
            </Text>
          </Link>
        </View>) : (
        <View>
          <Link
            style={styles.helpLink}
            href="/(auth)/login">
            <Text style={styles.helpLinkText} lightColor={colors.light.tint}>
              Đăng nhập
            </Text>
          </Link>
        </View>
      )}
      <Pressable onPress={() => handleSwitchRole()}>
        <Text style={styles.helpLinkText} lightColor={colors.light.tint}>Switch</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  separator: {
    marginVertical: 30,
    height: 1,
    width: '80%',
  },
  helpLink: {
    paddingVertical: 15,
  },
  helpLinkText: {
    textAlign: 'center',
  },
});
