import { StarPurple } from '@/components/icons/star-purple';
import { Icon } from '@/components/ui/icon';
import { NotificationPermissionModal } from '@/components/ui/notification-permission-modal';
import { COMING_SOON_FEATURES, ComingSoonFeatureKey } from '@/constants/coming-soon';
import { useComingSoonNotificationStore } from '@/store/use-coming-soon-notification-store';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as Notifications from 'expo-notifications';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const BACKGROUND_IMAGE = require('@/assets/images/background-capnhat.png');

type ComingSoonScreenProps = {
  featureKey: ComingSoonFeatureKey;
  onClose: () => void;
};

export function ComingSoonScreen({ featureKey, onClose }: ComingSoonScreenProps) {
  const insets = useSafeAreaInsets();
  const [isPermissionModalVisible, setIsPermissionModalVisible] = useState(false);
  const { featureNotifications, setFeatureNotificationSubscribed } = useComingSoonNotificationStore();
  const feature = COMING_SOON_FEATURES[featureKey];
  const isFeatureNotificationSubscribed = featureNotifications[featureKey];

  const notifyLabel = useMemo(() => {
    if (isFeatureNotificationSubscribed) return 'Đã đăng ký nhận thông báo';
    return 'Nhận thông báo';
  }, [isFeatureNotificationSubscribed]);

  const requestPermission = useCallback(async (allowProvisional = false) => {
    let permissionResult = await Notifications.getPermissionsAsync();

    if (!permissionResult.granted) {
      permissionResult = await Notifications.requestPermissionsAsync(
        allowProvisional
          ? {
            ios: {
              allowAlert: true,
              allowBadge: true,
              allowSound: true,
              allowProvisional: true,
            },
          }
          : undefined,
      );
    }

    const isGranted =
      permissionResult.granted ||
      permissionResult.status === 'granted' ||
      permissionResult.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;

    if (!isGranted && permissionResult.canAskAgain === false) {
      Alert.alert(
        'Quyền thông báo đang bị tắt',
        'Vui lòng mở Cài đặt để cho phép nhận thông báo từ ứng dụng.',
        [
          { text: 'Để sau', style: 'cancel' },
          {
            text: 'Mở cài đặt',
            onPress: () => Linking.openSettings(),
          },
        ]
      );
    }
    return isGranted;
  }, []);

  const handleAllow = useCallback(async () => {
    setIsPermissionModalVisible(false);
    const isGranted = await requestPermission(false);
    if (isGranted) {
      setFeatureNotificationSubscribed(featureKey, true);
    }
  }, [featureKey, requestPermission, setFeatureNotificationSubscribed]);

  const handleAllowScheduledSummary = useCallback(async () => {
    setIsPermissionModalVisible(false);
    const isGranted = await requestPermission(true);
    if (isGranted) {
      setFeatureNotificationSubscribed(featureKey, true);
    }
  }, [featureKey, requestPermission, setFeatureNotificationSubscribed]);

  const handleRequestPermission = useCallback(() => {
    setIsPermissionModalVisible(true);
  }, []);

  useEffect(() => {
    if (!isFeatureNotificationSubscribed) return;
    const syncPermissionStatus = async () => {
      const { status } = await Notifications.getPermissionsAsync();
      if (status !== 'granted') {
        setFeatureNotificationSubscribed(featureKey, false);
      }
    };
    syncPermissionStatus();
  }, [featureKey, isFeatureNotificationSubscribed, setFeatureNotificationSubscribed]);

  return (
    <LinearGradient
      colors={['#FFFFFF', '#FFFFFF', '#EAF4FF', '#DDEEFF']}
      locations={[0, 0.16, 0.5, 1]}
      start={{ x: 0.08, y: 0 }}
      end={{ x: 0.88, y: 1 }}
      style={styles.container}
    >
      <View style={[styles.headerSection, { paddingTop: Math.max(insets.top, 12) + 34 }]}>
        <TouchableOpacity
          style={[styles.closeButton, { top: Math.max(insets.top, 12) + 28 }]}
          activeOpacity={0.8}
          onPress={onClose}
        >
          <Icon name="X" size={20} color="#121212" strokeWidth={2.2} />
        </TouchableOpacity>

        <View style={styles.titleRow}>
          <StarPurple width={20} height={20} />
          <Text style={styles.title}>Tính năng đang phát triển</Text>
        </View>

        <Text style={styles.description}>
          Chúng tôi đang hoàn thiện tính năng {feature.label.toLowerCase()} để mang đến trải nghiệm tốt hơn cho bạn. Sẽ ra mắt trong thời gian sớm nhất. Vui lòng quay lại sau!
        </Text>

        <TouchableOpacity
          style={[styles.notifyButton, isFeatureNotificationSubscribed && styles.notifyButtonSuccess]}
          activeOpacity={isFeatureNotificationSubscribed ? 1 : 0.85}
          onPress={isFeatureNotificationSubscribed ? undefined : handleRequestPermission}
        >
          <Text
            style={[
              styles.notifyButtonText,
              isFeatureNotificationSubscribed && styles.notifyButtonTextSuccess,
            ]}
          >
            {notifyLabel}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.backgroundSection}>
        <Image
          source={BACKGROUND_IMAGE}
          contentFit="contain"
          contentPosition="bottom"
          allowDownscaling={false}
          style={styles.backgroundImage}
        />
      </View>

      <NotificationPermissionModal
        visible={isPermissionModalVisible}
        onAllow={handleAllow}
        onAllowScheduledSummary={handleAllowScheduledSummary}
        onDeny={() => setIsPermissionModalVisible(false)}
        onRequestClose={() => setIsPermissionModalVisible(false)}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  headerSection: {
    paddingHorizontal: 16,
    paddingBottom: 18,
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    right: 16,
    top: 26,
    width: 26,
    height: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '700',
    color: '#262626',
    textAlign: 'center',
    maxWidth: 220,
  },
  description: {
    marginTop: 8,
    textAlign: 'center',
    color: '#262626',
    fontSize: 13,
    lineHeight: 18,
    maxWidth: 330,
  },
  notifyButton: {
    marginTop: 16,
    minHeight: 40,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#0037CD',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  notifyButtonSuccess: {
    borderColor: '#05A84B',
    backgroundColor: '#F3FFF8',
  },
  notifyButtonText: {
    color: '#0037CD',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
  },
  notifyButtonTextSuccess: {
    color: '#05A84B',
  },
  backgroundSection: {
    flex: 1,
    position: 'relative',
    backgroundColor: 'transparent',
  },
  backgroundImage: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: 0,
    width: '100%',
    aspectRatio: 375 / 432,
  },
});
