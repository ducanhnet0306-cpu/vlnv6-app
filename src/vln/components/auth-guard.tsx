import React from 'react';
import { Redirect, useSegments } from 'expo-router';
import { useAuthStore } from '@/store/use-auth-store';
import { useShallow } from 'zustand/react/shallow';
import { StorageService } from '@/services/storage-service';

const PRIVATE_GROUPS = ['dashboard', 'chat', 'profile'];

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
  const isPrivateRoute = PRIVATE_GROUPS.includes(firstSegment);
  const hasSession = isAuthenticated || !!mergedToken;
  const resolvedRole = mergedRole || 'jobseeker';
  const [isResolvingSession, setIsResolvingSession] = React.useState(false);
  const hasRetriedSessionRef = React.useRef(false);
  const [canRedirectToLogin, setCanRedirectToLogin] = React.useState(false);
  const isGuardReady = isInitialized && hydratedSession.checked && !isResolvingSession;

  React.useEffect(() => {
    if (!isInitialized) {
      hasRetriedSessionRef.current = false;
      setIsResolvingSession(false);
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
      await new Promise((resolve) => setTimeout(resolve, 280));
      if (!isCancelled) {
        setIsResolvingSession(false);
      }
    };
    refreshSession();
    return () => {
      isCancelled = true;
    };
  }, [isInitialized, hasSession, initialize]);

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
    if (!isGuardReady) {
      setCanRedirectToLogin(false);
      return;
    }
    if (hasSession) {
      setCanRedirectToLogin(false);
      return;
    }
    let isCancelled = false;
    const confirmUnauthenticated = async () => {
      for (let attempt = 0; attempt < 5; attempt += 1) {
        if (attempt > 0) {
          await new Promise((resolve) => setTimeout(resolve, 150 * attempt));
        }
        const [nextToken, nextUser, nextRole] = await Promise.all([
          StorageService.getToken(),
          StorageService.getUser(),
          StorageService.getRole(),
        ]);
        if (isCancelled) return;
        if (nextToken || nextUser) {
          setHydratedSession({
            checked: true,
            token: nextToken,
            user: nextUser,
            role: nextRole,
          });
          setCanRedirectToLogin(false);
          return;
        }
      }
      if (!isCancelled) {
        setCanRedirectToLogin(true);
      }
    };
    confirmUnauthenticated();
    return () => {
      isCancelled = true;
    };
  }, [isGuardReady, hasSession]);

  if (!isGuardReady) {
    return null;
  }

  if (isPrivateRoute && !hasSession) {
    if (!canRedirectToLogin) {
      return null;
    }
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
