import { create } from 'zustand';
import { StorageService } from '@/services/storage-service';

interface AuthState {
  isAuthenticated: boolean;
  isInitialized: boolean;
  user: any | null;
  token: string | null;
  role: string | null;
  login: (token: string, refreshToken: string, user: any, role: string) => Promise<void>;
  logout: () => Promise<void>;
  initialize: () => Promise<void>;
  switchRole: () => Promise<void>;
}

const EMPTY_AUTH_STATE = {
  isAuthenticated: false,
  isInitialized: false,
  user: null,
  token: null,
  role: null,
};

const LOGGED_OUT_AUTH_STATE = {
  ...EMPTY_AUTH_STATE,
  isInitialized: true,
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const useAuthStore = create<AuthState>((set) => ({
  ...EMPTY_AUTH_STATE,
  
  initialize: async () => {
    let token: string | null = null;
    let user: any | null = null;
    let role: string | null = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      if (attempt > 0) {
        await sleep(120 * attempt);
      }
      const [nextToken, nextUser, nextRole] = await Promise.all([
        StorageService.getToken(),
        StorageService.getUser(),
        StorageService.getRole(),
      ]);
      token = nextToken;
      user = nextUser;
      role = nextRole;
      if (token) break;
    }
    const resolvedRole = token ? role : null;
    set({
      token,
      user,
      role: resolvedRole,
      isInitialized: true,
      isAuthenticated: !!token,
    });
  },
  login: async (token, refreshToken, user, role) => {
    await StorageService.setToken(token, refreshToken, user, role);
    set({ user, token, role, isInitialized: true, isAuthenticated: true });
  },
  logout: async () => {
    await StorageService.clearToken();
    set(LOGGED_OUT_AUTH_STATE);
  },
  switchRole: async () => {
    set(state => {
      const newRole = state.role === 'employer' ? 'jobseeker' : 'employer';
      StorageService.setRole(newRole);
      return { ...state, role: newRole };
    });
  }
}));
