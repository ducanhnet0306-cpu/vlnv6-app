import { StarPurple } from '@/components/icons/star-purple';
import { Icon } from '@/components/ui/icon';
import { COMING_SOON_FEATURES, ComingSoonFeatureKey } from '@/constants/coming-soon';
import { useComingSoonNotificationStore } from '@/store/use-coming-soon-notification-store';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as Notifications from 'expo-notifications';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  Modal,
  Pressable,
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
    if (isFeatureNotificationSubscribed) return `Đã đăng ký nhận thông báo ${feature.label}`;
    return `Nhận thông báo khi ${feature.label.toLowerCase()} ra mắt`;
  }, [feature.label, isFeatureNotificationSubscribed]);

  const requestPermission = useCallback(async (allowProvisional = false) => {
    let permissionResult = await Notifications.getPermissionsAsync();

    if (!permissionResult.granted) {
      const permissionOptions = allowProvisional
        ? {
          ios: {
            allowAlert: true,
            allowBadge: true,
            allowSound: true,
            allowProvisional: true,
          },
        }
        : undefined;
      permissionResult = await Notifications.requestPermissionsAsync(permissionOptions);
    }

    const isGranted = permissionResult.granted || permissionResult.status === 'granted';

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
          activeOpacity={0.85}
          onPress={handleRequestPermission}
        >
          <Icon
            name="Bell"
            size={20}
            color={isFeatureNotificationSubscribed ? '#05A84B' : '#0037CD'}
            strokeWidth={2}
          />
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

      <Modal
        visible={isPermissionModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsPermissionModalVisible(false)}
      >
        <View style={styles.permissionOverlay}>
          <View style={styles.permissionDialog}>
            <Text style={styles.permissionTitle}>“Vieclam.net” Would Like to Send You Notifications</Text>
            <Text style={styles.permissionDescription}>
              Notifications may include alerts, sounds, and icon badges. These can be configured in
              Settings.
            </Text>

            <Pressable style={styles.permissionAction} onPress={handleAllow}>
              <Text style={styles.permissionActionText}>Allow</Text>
            </Pressable>
            <Pressable style={styles.permissionAction} onPress={handleAllowScheduledSummary}>
              <Text style={styles.permissionActionText}>Allow in Scheduled Summary</Text>
            </Pressable>
            <Pressable
              style={styles.permissionAction}
              onPress={() => setIsPermissionModalVisible(false)}
            >
              <Text style={styles.permissionActionText}>{"Don't Allow"}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#0037CD',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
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
  permissionOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  permissionDialog: {
    width: '100%',
    maxWidth: 300,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    overflow: 'hidden',
    alignItems: 'center',
  },
  permissionTitle: {
    marginTop: 16,
    paddingHorizontal: 18,
    textAlign: 'center',
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '700',
    color: '#111827',
  },
  permissionDescription: {
    marginTop: 8,
    marginBottom: 10,
    paddingHorizontal: 18,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 18,
    color: '#374151',
  },
  permissionAction: {
    width: '100%',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionActionText: {
    fontSize: 17,
    lineHeight: 22,
    color: '#007AFF',
    fontWeight: '500',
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
