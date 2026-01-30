import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { RelativePathString } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeBack } from '@/hooks/use-safe-back';
import { Text } from '../ui/themed';

type BackButtonProps = {
  href?: RelativePathString | '/' | '/(jobseeker)' | '/(employer)/employer-index';
  label?: string;
};

export function BackButton({
  href = '/',
  label = '',
}: BackButtonProps) {
  const { goBack, canGoBack } = useSafeBack({ href, enableHardwareBack: true });

  if (!canGoBack) return null;

  return (
    <Pressable onPress={goBack} style={styles.container}>
      <Ionicons name="chevron-back" size={32} color="#fff" />
      {label && <Text style={styles.text}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 40,
    justifyContent: 'center',
  },
  text: {
    fontSize: 16,
  },
});
