import Constants from 'expo-constants';
import * as Application from 'expo-application';
import * as Updates from 'expo-updates';

type Environment = 'development' | 'preview' | 'staging' | 'production';

interface AppConfig {
  environment: Environment;
  apiUrl: string;
  wsUrl: string;
  agoraAppId: string;
  streamChatKey: string;
  sentryDsn: string | null;
  version: string;
  buildNumber: string;
  isDevelopment: boolean;
  isStaging: boolean;
  isProduction: boolean;
  features: {
    audioCall: boolean;
    videoCall: boolean;
    chat: boolean;
    debugMode: boolean;
  };
}

const extra = Constants.expoConfig?.extra || {};

export const Config: AppConfig = {
  environment: extra.environment || 'development',
  apiUrl: extra.apiUrl,
  wsUrl: extra.wsUrl,
  agoraAppId: extra.agoraAppId,
  streamChatKey: extra.streamChatKey,
  sentryDsn: extra.sentryDsn,
  
  version: Application.nativeApplicationVersion || '',
  buildNumber: Application.nativeBuildVersion || '1',
  
  isDevelopment: extra.environment === 'development',
  isStaging: extra.environment === 'staging',
  isProduction: extra.environment === 'production',
  
  features: {
    audioCall: process.env.ENABLE_AUDIO_CALL === 'true',
    videoCall: process.env.ENABLE_VIDEO_CALL === 'true',
    chat: process.env.ENABLE_CHAT === 'true',
    debugMode: process.env.DEBUG_MODE === 'true',
  },
};

// Runtime environment info
export const RuntimeInfo = {
  nativeVersion: Application.nativeApplicationVersion,
  nativeBuildNumber: Application.nativeBuildVersion,
  runtimeVersion: Updates.runtimeVersion,
  updateId: Updates.updateId,
  channel: Updates.channel,
};

// Log configuration in dev mode
if (Config.isDevelopment) {
  console.log('=== App Configuration ===');
  console.log('Environment:', Config.environment);
  console.log('API URL:', Config.apiUrl);
  console.log('Version:', Config.version);
  console.log('Build:', Config.buildNumber);
  console.log('Features:', Config.features);
  console.log('========================');
}