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
};

export const createSafeTopPadding = (top: number) =>
  StyleSheet.create({
    container: { paddingTop: top },
  }).container;
