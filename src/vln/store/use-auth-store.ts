import { create } from 'zustand';
import { StorageService } from '@/services/storage-service';

interface AuthState {
  isAuth: boolean;
  isInitialized: boolean;
  user: any | null;
  token: string | null;
  role?: string;
  login: (token: string, refreshToken: string, user: any) => Promise<void>;
  logout: () => Promise<void>;
  initialize: () => Promise<void>;
  switchRole: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuth: false,
  isInitialized: false,
  user: null,
  token: null,
  initialize: async () => {
    const token = await StorageService.getToken();
    const user = await StorageService.getUserData();
    const role = await StorageService.get("user_role") || 'jobseeker';
    set({
      token,
      user,
      role,
      isInitialized: true
    });
  },
  login: async (token, refreshToken, user) => {
    await StorageService.setTokens(token, refreshToken, user);
    set({ user, token });
  },
  logout: async () => {
    await StorageService.clearTokens();
    set({ user: null, token: null });
  },
  switchRole: async () => set((state) => ({ ...state, role: state.role==='employer' ? 'jobseeker' : 'employer'})),
}));