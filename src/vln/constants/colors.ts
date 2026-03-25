import { Warning } from "postcss";

const tintColorLight = '#004DCD';
const tintColorDark = '#fff';

/**
 * PALETTE MÀU CHUẨN (Đồng bộ với tailwind.config.js)
 */
export default {
  // Brand & Basic
  brand: '#004DCD',
  brandDeep: '#003082',
  brandBright: '#0030B2',
  white: '#ffffff',
  black: '#000',
  primary: '#004DCD',
  secondary: '#6c757d',
  transparent: 'transparent',

  // Backgrounds & Surface (Thay thế cho surface)
  background: {
    main: '#ffffff',
    border: '#E3E3E5',
    divider: '#F0F0F0',
    lighter: '#ECEDEF',
    band: '#F4F4F4',
    tint: '#F0F4FF',
    gray: '#F3F4F6',
  },

  // Giữ surface cho tương thích ngược
  surface: {
    white: '#ffffff',
    border: '#E3E3E5',
    divider: '#F0F0F0',
    lighter: '#ECEDEF',
    band: '#F4F4F4',
    tint: '#F0F4FF',
    gray: '#F3F4F6',
  },

  // Text Colors
  text: {
    main: '#212325',
    muted: '#64646D',
    subtle: '#999999',
    dark: '#333333',
    darker: '#717375',
    placeholder: '#A3A3A3',
    warning: '#E59900',
    success: '#078959',
    white: '#FFFFFF',
    red: '#BF1D28',
  },

  // Status & Semantic Colors
  status: {
    hot: '#D90000',
    urgent: '#007536',
    danger: '#BF1D28',
    salary: '#CF1322',
    like: '#1992F5',
    success: '#28a745',
    warning: '#FFA500',
    partner: '#FF641E',
  },

  // Legacy & Basic
  lightest: '#f5f7f9',
  lighter: '#ecedef',
  cement: '#b1b3b5',
  darker: '#595959',
  darkest: '#212325',
  default: '#000000',
  success: '#28a745',
  danger: '#dc3545',
  warning: '#ffc107',
  spinner: '#666',
  hyperlink: '#003082',
  heading: '#002999',

  light: {
    text: '#000',
    background: '#fff',
    tint: tintColorLight,
    tabIconDefault: '#ccc',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#fff',
    background: '#000',
    tint: tintColorDark,
    tabIconDefault: '#ccc',
    tabIconSelected: tintColorDark,
  },
};
