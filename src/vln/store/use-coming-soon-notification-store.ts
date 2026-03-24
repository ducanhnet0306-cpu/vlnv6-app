import { ComingSoonFeatureKey } from '@/constants/coming-soon';
import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type FeatureNotificationState = Record<ComingSoonFeatureKey, boolean>;

interface ComingSoonNotificationState {
  featureNotifications: FeatureNotificationState;
  hasHandledInitialPermissionPrompt: boolean;
  setFeatureNotificationSubscribed: (featureKey: ComingSoonFeatureKey, subscribed: boolean) => void;
  setAllFeatureNotificationSubscribed: (subscribed: boolean) => void;
  setHasHandledInitialPermissionPrompt: (handled: boolean) => void;
}

const comingSoonNotificationStorage = {
  getItem: async (name: string) => SecureStore.getItemAsync(name),
  setItem: async (name: string, value: string) => SecureStore.setItemAsync(name, value),
  removeItem: async (name: string) => SecureStore.deleteItemAsync(name),
};

const defaultFeatureNotifications: FeatureNotificationState = {
  notification: false,
  messages: false,
  chat: false,
  account: false,
};

export const useComingSoonNotificationStore = create<ComingSoonNotificationState>()(
  persist(
    (set) => ({
      featureNotifications: defaultFeatureNotifications,
      hasHandledInitialPermissionPrompt: false,
      setFeatureNotificationSubscribed: (featureKey, subscribed) =>
        set((state) => ({
          featureNotifications: {
            ...state.featureNotifications,
            [featureKey]: subscribed,
          },
        })),
      setAllFeatureNotificationSubscribed: (subscribed) =>
        set(() => ({
          featureNotifications: {
            notification: subscribed,
            messages: subscribed,
            chat: subscribed,
            account: subscribed,
          },
        })),
      setHasHandledInitialPermissionPrompt: (handled) =>
        set(() => ({
          hasHandledInitialPermissionPrompt: handled,
        })),
    }),
    {
      name: 'coming-soon-notification-store',
      storage: createJSONStorage(() => comingSoonNotificationStorage),
      version: 3,
      migrate: () => ({
        featureNotifications: defaultFeatureNotifications,
        hasHandledInitialPermissionPrompt: false,
      }),
    },
  ),
);
