import { StyleSheet } from 'react-native';
import colors from '@/constants/colors';

export const commonStyles = {
  // Style cơ bản cho thẻ JobCard
  cardBase: StyleSheet.create({
    card: {
      backgroundColor: colors.white,
      borderColor: '#E3E3E5',
    },
  }).card,

  // Dải phân cách mảnh giữa các item
  dividerThin: StyleSheet.create({
    divider: {
      height: 1,
      backgroundColor: '#F0F0F0',
    },
  }).divider,

  // Các style cơ bản cho Text
  textBase: StyleSheet.create({
    // Loại bỏ padding mặc định của font để căn giữa chuẩn hơn
    noFontPadding: {
      includeFontPadding: false,
      textAlignVertical: 'center',
    },
  }),

  // Định nghĩa độ giãn dòng (Line Height) chuẩn cho các loại Text
  lineHeight: StyleSheet.create({
    tight: { lineHeight: 18 },  // Dùng cho Text mô tả ngắn (12px)
    normal: { lineHeight: 24 }, // Dùng cho tiêu đề công việc bình thường
    loose: { lineHeight: 34 },  // Dùng cho tiêu đề khi có kèm nhãn Hot/Gấp
  }),

  // Hệ thống bóng đổ (Shadow) chuẩn hóa cho Android/iOS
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

// Hàm hỗ trợ tạo padding top an toàn cho các màn hình (Safe Area)
export const createSafeTopPadding = (top: number) =>
  StyleSheet.create({
    container: { paddingTop: top },
  }).container;
