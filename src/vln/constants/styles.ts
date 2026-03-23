import { StyleSheet } from 'react-native';
import colors from '@/constants/colors';

/**
 * COMMON STYLES
 * Hệ thống style dùng chung dựa trên config Tailwind chuẩn.
 * Ưu tiên dùng className (NativeWind) cho style tĩnh.
 * Dùng commonStyles cho các trường hợp cần StyleSheet hoặc style động.
 */
export const commonStyles = {
  // 1. CARDS & CONTAINERS
  cardBase: StyleSheet.create({
    card: {
      backgroundColor: colors.white,
      borderColor: colors.background.border,
      borderRadius: 8, // sz-sm
      borderWidth: 1,
    },
  }).card,

  // 2. DIVIDERS
  dividerThin: StyleSheet.create({
    divider: {
      height: 1,
      backgroundColor: colors.background.divider,
    },
  }).divider,

  // 3. TEXT UTILS
  textBase: StyleSheet.create({
    // Loại bỏ padding mặc định của font để căn giữa chuẩn hơn
    noFontPadding: {
      includeFontPadding: false,
      textAlignVertical: 'center',
    },
  }),

  // 4. TYPOGRAPHY (Line Heights)
  // Khớp với config fontSize trong tailwind.config.js
  lineHeight: StyleSheet.create({
    tight: { lineHeight: 18 },  // tương ứng text-xs
    normal: { lineHeight: 24 }, // tương ứng text-base
    loose: { lineHeight: 34 },  // tương ứng text-2xl
  }),

  // 5. SPACING (Giá trị cố định cho StyleSheet)
  spacing: {
    xxs: 2,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    '2xl': 24,
    '3xl': 32,
  },

  // 6. PIXELS (Giá trị kích thước chuẩn hóa cho StyleSheet)
  pixels: {
    logo: 77,
    chip: 80,
    header: 56,
    icon: {
      xs: 12,
      sm: 16,
      md: 24,
      lg: 32,
      xl: 48,
    },
    image: {
      xs: 32,
      sm: 40,
      base: 52,
      md: 64,
      lg: 80,
      xl: 120,
    },
    control: {
      sm: 36,
      base: 40,
      md: 48,
      lg: 56,
    },
    radius: {
      none: 0,
      xs: 4,
      sm: 8,
      md: 12,
      lg: 16,
      xl: 24,
      full: 9999,
    },
  },

  // 7. Z-INDEX
  zIndex: {
    base: 1,
    docked: 10,
    sticky: 50,
    header: 100,
    modal: 200,
    overlay: 300,
  },

  // 8. SHADOW SYSTEM
  shadow: StyleSheet.create({
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 4,
    },
  }),
};

// 9. SAFE AREA HELPERS
export const createSafeTopPadding = (top: number) =>
  StyleSheet.create({
    container: { paddingTop: top },
  }).container;

export const createSafeBottomPadding = (bottom: number) =>
  StyleSheet.create({
    container: { paddingBottom: bottom },
  }).container;

export const createDynamicWidth = (width: number) =>
  StyleSheet.create({
    value: { width },
  }).value;

export const createCardSurfaceStyle = (backgroundColor: string, borderColor: string) =>
  StyleSheet.create({
    card: {
      backgroundColor,
      borderColor,
    },
  }).card;
