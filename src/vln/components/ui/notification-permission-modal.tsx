import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

type NotificationPermissionModalProps = {
  visible: boolean;
  onAllow: () => void;
  onAllowScheduledSummary?: () => void;
  onDeny: () => void;
  onRequestClose: () => void;
};

export function NotificationPermissionModal({
  visible,
  onAllow,
  onAllowScheduledSummary,
  onDeny,
  onRequestClose,
}: NotificationPermissionModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onRequestClose}
    >
      <View style={styles.permissionOverlay}>
        <View style={styles.permissionDialog}>
          <Text style={styles.permissionTitle}>“Vieclam.net” Would Like to Send You Notifications</Text>
          <Text style={styles.permissionDescription}>
            Notifications may include alerts, sounds, and icon badges. These can be configured in
            Settings.
          </Text>

          <Pressable style={styles.permissionAction} onPress={onAllow}>
            <Text style={styles.permissionActionText}>Allow</Text>
          </Pressable>
          {onAllowScheduledSummary ? (
            <Pressable style={styles.permissionAction} onPress={onAllowScheduledSummary}>
              <Text style={styles.permissionActionText}>Allow in Scheduled Summary</Text>
            </Pressable>
          ) : null}
          <Pressable style={styles.permissionAction} onPress={onDeny}>
            <Text style={styles.permissionActionText}>{"Don't Allow"}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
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
});
