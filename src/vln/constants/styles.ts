import { StyleSheet } from 'react-native';
import colors from '@/constants/colors';

export const commonStyles = {
  cardBase: StyleSheet.create({
    card: {
      backgroundColor: colors.white,
      borderColor: '#E3E3E5',
    },
  }).card,

  dividerThin: StyleSheet.create({
    divider: {
      height: 1,
      backgroundColor: '#F0F0F0',
    },
  }).divider,

  // Text base styles
  textBase: StyleSheet.create({
    noFontPadding: {
      includeFontPadding: false,
      textAlignVertical: 'center',
    },
  }),

  // Common Line Heights
  lineHeight: StyleSheet.create({
    tight: { lineHeight: 18 },
    normal: { lineHeight: 24 },
    loose: { lineHeight: 34 },
  }),

  // Common Shadows
  shadow: StyleSheet.create({
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
  }),
};

export const createSafeTopPadding = (top: number) =>
  StyleSheet.create({
    container: { paddingTop: top },
  }).container;
