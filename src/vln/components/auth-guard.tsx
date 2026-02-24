import React from 'react';
import { Redirect, useSegments } from 'expo-router';
import { useAuthStore } from '@/store/use-auth-store';
import { useShallow } from 'zustand/react/shallow';

const PRIVATE_GROUPS = ['dashboard', 'chat', 'profile'];
// const ROLE_GROUPS: Record<string, 'employer' | 'jobseeker'> = {
//   '(employer)': 'employer',
//   '(jobseeker)': 'jobseeker',
// };

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isInitialized, isAuthenticated, role } = useAuthStore(useShallow((state) => ({
    isInitialized: state.isInitialized,
    isAuthenticated: state.isAuthenticated,
    role: state.role,
  })));
  const segments: string[] = useSegments();

  if (!isInitialized) {
    return null; // hoặc SplashScreen
  }

  const isAuthRoute = segments[0] === '(auth)';
  const isPrivateRoute = PRIVATE_GROUPS.includes(segments[0]);

  if (isPrivateRoute && !isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  if (isAuthenticated && isAuthRoute) {
    if (role === 'employer') {
      return <Redirect href="/(employer)/employer-index" />;
    }
    else {
      return <Redirect href="/(jobseeker)" />;
    }
  }

  return <>{children}</>;
}