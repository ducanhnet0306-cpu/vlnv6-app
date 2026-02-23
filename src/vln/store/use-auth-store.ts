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

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  isInitialized: false,
  user: null,
  token: null,
  role: null,
  
  initialize: async () => {
    const token = await StorageService.getToken();
    const user = await StorageService.getUser();
    const role = await StorageService.getRole();
    set(state => {
      if (state.isInitialized) return state;
      return {
        token,
        user,
        role,
        isInitialized: true,
        isAuthenticated: !!token,
      };
    });
  },
  login: async (token, refreshToken, user, role) => {
    await StorageService.setToken(token, refreshToken, user);
    set({ user, token, role, isInitialized: true, isAuthenticated: true });
  },
  logout: async () => {
    await StorageService.clearToken();
    set({ user: null, token: null, isAuthenticated: false, role: undefined });
  },
  switchRole: async () => {
    set(state => {
      const newRole = state.role === 'employer' ? 'jobseeker' : 'employer';
      StorageService.setRole(newRole);
      return { ...state, role: newRole };
    });
  }
}));