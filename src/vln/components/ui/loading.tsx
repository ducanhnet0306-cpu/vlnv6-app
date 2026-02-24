import colors from '@/constants/colors';
import React from 'react';
import { View, ActivityIndicator, StyleSheet, ViewStyle } from 'react-native';
import { Text } from './themed';
import { useTranslation } from 'react-i18next';

const Loading = ({ headerStyle }: { headerStyle?: ViewStyle }) => {
  const { t } = useTranslation();
  return (
    <View style={[styles.center, headerStyle]}>
      <ActivityIndicator size="small" color={colors.spinner} />
      <Text style={styles.loading}>{t('loading')}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    zIndex: 5
  },
  loading: {
    marginTop: 10,
    fontSize: 14,
    color: colors.spinner,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  }
});

export default Loading;