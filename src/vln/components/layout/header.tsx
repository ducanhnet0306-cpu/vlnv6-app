import  React from 'react';
import { StyleSheet, Platform } from 'react-native';
import { useSafeBack } from '@/hooks/use-safe-back';
import { BackButton } from './back-button';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { View, Text } from '../ui/themed';

type HeaderProps = {
  title?: string;
  right?: React.ReactNode;
  hideBack?: boolean;
};
const HEADER_HEIGHT = Platform.OS === 'ios' ? 44 : 56;
export function Header({
  title,
  right,
  hideBack = false
}: HeaderProps) {
  const insets = useSafeAreaInsets();
  const { canGoBack } = useSafeBack();

  return (
    <View
      style={[
        styles.container,
        { 
          height: HEADER_HEIGHT + insets.top,
          paddingTop: insets.top
        },
      ]}
    >
      <View style={styles.left}>
        {!hideBack && canGoBack && <BackButton />}
      </View>

      <View style={styles.center}>
        {!!title && <Text style={styles.title}>{title}</Text>}
      </View>

      <View style={styles.right}>
        {right}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#084ab9',
    tintColor: '#fff',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  left: {
    width: 80,
    justifyContent: 'center',
    backgroundColor: 'transparent',
    tintColor: '#fff',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'transparent',
    tintColor: '#fff',
  },
  right: {
    width: 80,
    alignItems: 'flex-end',
    paddingRight: 12,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: '#fff',
  },
});
