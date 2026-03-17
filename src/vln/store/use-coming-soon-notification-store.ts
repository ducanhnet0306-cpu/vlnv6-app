import { ComingSoonFeatureKey } from '@/constants/coming-soon';
import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type FeatureNotificationState = Record<ComingSoonFeatureKey, boolean>;

interface ComingSoonNotificationState {
  featureNotifications: FeatureNotificationState;
  setFeatureNotificationSubscribed: (featureKey: ComingSoonFeatureKey, subscribed: boolean) => void;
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
      setFeatureNotificationSubscribed: (featureKey, subscribed) =>
        set((state) => ({
          featureNotifications: {
            ...state.featureNotifications,
            [featureKey]: subscribed,
          },
        })),
    }),
    {
      name: 'coming-soon-notification-store',
      storage: createJSONStorage(() => comingSoonNotificationStorage),
      version: 2,
      migrate: () => ({
        featureNotifications: defaultFeatureNotifications,
      }),
    },
  ),
);
