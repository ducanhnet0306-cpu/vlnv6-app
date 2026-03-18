import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';

const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_DATA_KEY = 'user_data';
const USER_ROLE_KEY = 'user_role';
const CLIENT_ID_KEY = "client_id"

export const StorageService = {
  async get(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },

  async set(key: string, value: string): Promise<void> {
    try {
      return await SecureStore.setItemAsync(key, value);
    } catch {
    }
  },

  async setToken(accessToken: string, refreshToken: string, user: any, role?: string): Promise<void> {
    try {
      await this.set(ACCESS_TOKEN_KEY, accessToken);
      await this.set(REFRESH_TOKEN_KEY, refreshToken);
      await this.set(USER_DATA_KEY, JSON.stringify(user));
      if (role) {
        await this.set(USER_ROLE_KEY, role);
      }
    } catch (error) {
      console.error('Lỗi khi lưu token:', error);
    }
  },

  async getUser(): Promise<string | null> {
    const data = await this.get(USER_DATA_KEY);
    if (data) try { return JSON.parse(data); } catch (e) { }
    return null;
  },

  async getToken(): Promise<string | null> {
    return await this.get(ACCESS_TOKEN_KEY);
  },

  async getRefreshToken(): Promise<string | null> {
    return await this.get(REFRESH_TOKEN_KEY);
  },

  async clearToken(): Promise<void> {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_DATA_KEY);
    await SecureStore.deleteItemAsync(USER_ROLE_KEY);
  },

  async isAuthenticated(): Promise<boolean> {
    const token = await this.getToken();
    return !!token;
  },

  async getRole(): Promise<string | null> {
    return await this.get(USER_ROLE_KEY) || 'jobseeker';
  },

  async setRole(role: string): Promise<void> {
    await this.set(USER_ROLE_KEY, role);
  },
  async getClientId(): Promise<string> {
    let clientId: string | null = '';
    try {
      clientId = await this.get(CLIENT_ID_KEY);
      if (!clientId) {
        clientId = Crypto.randomUUID();
        await this.set(CLIENT_ID_KEY, clientId);
      }
    } catch {
    }

    return clientId || '';
  }
};
