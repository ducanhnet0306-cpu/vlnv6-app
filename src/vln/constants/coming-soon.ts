export type ComingSoonFeatureKey = 'notification' | 'messages' | 'chat' | 'account';

type ComingSoonFeatureModel = {
  key: ComingSoonFeatureKey;
  label: string;
};

export const COMING_SOON_FEATURES: Record<ComingSoonFeatureKey, ComingSoonFeatureModel> = {
  notification: {
    key: 'notification',
    label: 'Thông báo',
  },
  messages: {
    key: 'messages',
    label: 'Tin nhắn',
  },
  chat: {
    key: 'chat',
    label: 'Tin nhắn',
  },
  account: {
    key: 'account',
    label: 'Cá nhân',
  },
};

export function resolveComingSoonFeatureKey(value?: string): ComingSoonFeatureKey {
  if (!value) return 'notification';
  if (value === 'notification' || value === 'messages' || value === 'chat' || value === 'account') {
    return value;
  }
  return 'notification';
}
