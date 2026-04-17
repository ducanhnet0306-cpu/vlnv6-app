const IS_STAGING = process.env.APP_ENV === 'staging';

// Hậu tố để phân biệt staging vs dev/production
const appSuffix = IS_STAGING ? '.staging' : '';
const nameSuffix = IS_STAGING ? ' (QC)' : '';
const schemeSuffix = IS_STAGING ? '-staging' : '';

/** @type {import('expo/config').ExpoConfig} */
const config = {
  name: `vieclamnet${nameSuffix}`,
  slug: 'vieclamnet',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/logo2.png',
  scheme: `vieclamnet${schemeSuffix}`,
  userInterfaceStyle: 'automatic',
  newArchEnabled: true,
  assetBundlePatterns: ['**/*'],
  runtimeVersion: {
    policy: 'fingerprint',
  },
  extra: {
    eas: {
      projectId: '8fa08eea-6613-45d1-8eef-c502054644ed',
    },
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: `net.dinhanh.vieclamnet${appSuffix}`,
    infoPlist: {
      NSCameraUsageDescription: 'App cần quyền truy cập camera để chụp ảnh',
      NSPhotoLibraryUsageDescription: 'App cần quyền truy cập thư viện ảnh',
      NSLocationWhenInUseUsageDescription:
        'App cần quyền vị trí để hiển thị nội dung liên quan',
      ITSAppUsesNonExemptEncryption: false,
    },
    config: {
      googleMapsApiKey: 'GOOGLE_MAPS_API_KEY',
    },
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/images/logo2.png',
    },
    edgeToEdgeEnabled: true,
    predictiveBackGestureEnabled: false,
    package: `net.dinhanh.vieclamnet${appSuffix}`,
    permissions: [
      'CAMERA',
      'READ_EXTERNAL_STORAGE',
      'WRITE_EXTERNAL_STORAGE',
      'ACCESS_FINE_LOCATION',
    ],
    config: {
      googleMaps: {
        apiKey: 'GOOGLE_MAPS_API_KEY',
      },
    },
  },
  web: {
    bundler: 'metro',
    output: 'static',
    favicon: './assets/images/logo2.png',
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        image: './assets/images/logo2.png',
        imageWidth: 200,
        resizeMode: 'contain',
      },
    ],
    'expo-secure-store',
    'expo-updates',
    'expo-notifications',
    'expo-background-task',
    'expo-font',
    'expo-localization',
  ],
  experiments: {
    typedRoutes: true,
  },
  owner: 'dinhanhjsc',
  updates: {
    enabled: true,
    checkAutomatically: 'ON_LOAD',
    fallbackToCacheTimeout: 0,
    url: 'https://u.expo.dev/8fa08eea-6613-45d1-8eef-c502054644ed',
  },
};

export default { expo: config };
