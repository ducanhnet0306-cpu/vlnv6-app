import { StyleProp, ViewStyle } from "react-native";

export type IconProps = {
  color?: string;
  strokeWidth?: number;
  isActive?: boolean;
  width?: number
  height?: number
  style?: StyleProp<ViewStyle>
  fill?: string
};