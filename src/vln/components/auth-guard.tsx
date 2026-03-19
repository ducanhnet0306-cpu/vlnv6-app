import React from 'react';
import { Redirect, useSegments } from 'expo-router';
import { useAuthStore } from '@/store/use-auth-store';
import { useShallow } from 'zustand/react/shallow';
import { StorageService } from '@/services/storage-service';
import { Platform } from 'react-native';

const PRIVATE_GROUPS = ['(employer)', 'dashboard', 'chat', 'profile'];

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isInitialized, isAuthenticated, role, token, user, initialize } = useAuthStore(useShallow((state) => ({
    isInitialized: state.isInitialized,
    isAuthenticated: state.isAuthenticated,
    role: state.role,
    token: state.token,
    user: state.user,
    initialize: state.initialize,
  })));
  const [hydratedSession, setHydratedSession] = React.useState<{
    checked: boolean;
    token: string | null;
    user: any | null;
    role: string | null;
  }>({
    checked: false,
    token: null,
    user: null,
    role: null,
  });
  const segments: string[] = useSegments();
  const firstSegment = segments[0] || '';
  const mergedToken = token || hydratedSession.token;
  const mergedUser = user || hydratedSession.user;
  const mergedRole = role || hydratedSession.role || (typeof mergedUser === 'object' && mergedUser ? mergedUser.role : null);
  const isAuthRoute = firstSegment === '(auth)';
  const isRootModalRoute = firstSegment === '(modals)' && !segments[1];
  const isModalLoginRoute = firstSegment === '(modals)' && segments[1] === 'login';
  const isAuthLikeRoute = isAuthRoute || isModalLoginRoute;
  const isJobseekerRoute = firstSegment === '(jobseeker)';
  const isPrivateRoute = PRIVATE_GROUPS.includes(firstSegment);
  const hasSession = isAuthenticated || !!mergedToken;
  const resolvedRole = mergedRole || 'jobseeker';
  const [isResolvingSession, setIsResolvingSession] = React.useState(false);
  const [shouldForceAndroidHomeOnStartup, setShouldForceAndroidHomeOnStartup] = React.useState(Platform.OS === 'android');
  const hasRetriedSessionRef = React.useRef(false);
  const isGuardReady = isInitialized && hydratedSession.checked && !isResolvingSession;

  React.useEffect(() => {
    if (!isInitialized) {
      hasRetriedSessionRef.current = false;
      setIsResolvingSession(false);
      return;
    }
    if (hydratedSession.checked) {
      return;
    }
    if (hasSession) {
      hasRetriedSessionRef.current = false;
      setIsResolvingSession(false);
      return;
    }
    if (hasRetriedSessionRef.current) {
      return;
    }
    hasRetriedSessionRef.current = true;
    let isCancelled = false;
    const refreshSession = async () => {
      setIsResolvingSession(true);
      await initialize();
      if (!isCancelled) {
        setIsResolvingSession(false);
      }
    };
    refreshSession();
    return () => {
      isCancelled = true;
    };
  }, [isInitialized, hydratedSession.checked, hasSession, initialize]);

  React.useEffect(() => {
    if (!isInitialized) {
      setHydratedSession((state) => ({
        ...state,
        checked: false,
      }));
      return;
    }

    let isCancelled = false;
    const hydrateFromStorage = async () => {
      let hydratedToken: string | null = null;
      let hydratedUser: any | null = null;
      let hydratedRole: string | null = null;
      for (let attempt = 0; attempt < 3; attempt += 1) {
        if (attempt > 0) {
          await new Promise((resolve) => setTimeout(resolve, 120 * attempt));
        }
        const [nextToken, nextUser, nextRole] = await Promise.all([
          StorageService.getToken(),
          StorageService.getUser(),
          StorageService.getRole(),
        ]);
        hydratedToken = nextToken;
        hydratedUser = nextUser;
        hydratedRole = nextRole;
        if (hydratedToken || hydratedUser) break;
      }
      if (isCancelled) return;
      setHydratedSession({
        checked: true,
        token: hydratedToken,
        user: hydratedUser,
        role: hydratedRole,
      });
    };
    hydrateFromStorage();

    return () => {
      isCancelled = true;
    };
  }, [isInitialized]);

  React.useEffect(() => {
    if (!isInitialized) return;
    if (token || user) return;
    if (!hydratedSession.token && !hydratedSession.user && !hydratedSession.role) return;
    setHydratedSession({
      checked: true,
      token: null,
      user: null,
      role: null,
    });
  }, [isInitialized, token, user, hydratedSession.token, hydratedSession.user, hydratedSession.role]);

  React.useEffect(() => {
    if (!isGuardReady) return;
    if (!shouldForceAndroidHomeOnStartup) return;
    if (!isJobseekerRoute) return;
    setShouldForceAndroidHomeOnStartup(false);
  }, [isGuardReady, shouldForceAndroidHomeOnStartup, isJobseekerRoute]);

  if (!isGuardReady) {
    return null;
  }

  if (shouldForceAndroidHomeOnStartup && !isJobseekerRoute) {
    return <Redirect href="/(jobseeker)" />;
  }

  if (isPrivateRoute && !hasSession) {
    return <Redirect href="/(auth)/login" />;
  }

  if (hasSession && isAuthLikeRoute) {
    if (resolvedRole === 'employer') {
      return <Redirect href="/(employer)/employer-index" />;
    }
    return <Redirect href="/(jobseeker)" />;
  }

  if (hasSession && isRootModalRoute) {
    if (resolvedRole === 'employer') {
      return <Redirect href="/(employer)/employer-index" />;
    }
    return <Redirect href="/(jobseeker)" />;
  }

  return <>{children}</>;
}
