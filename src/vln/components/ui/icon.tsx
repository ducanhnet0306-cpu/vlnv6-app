import React, { ComponentType, FunctionComponent } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import {
  Search,
  Settings,
  User,
  Bell,
  Heart,
  ShoppingCart,
  ChevronRight,
  ChevronLeft,
  ArrowLeft,
  ArrowLeftCircle,
  NotepadText,
  Menu,
  X,
  Check,
  AlertCircle,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Plus,
  Minus,
  Edit,
  Trash2,
  Share2,
  Bookmark,
  Star,
  Calendar,
  Camera,
  Download,
  Upload,
  Filter,
  Info,
  MessageCircle,
  Phone,
  MapPin,
  Clock,
  TrendingUp,
  TrendingDown,
  Award,
  Shield,
  LogOut,
  LogIn,
  Copy,
  ExternalLink,
  RefreshCw,
  MoreVertical,
  MoreHorizontal,
  Pin,
  ChevronUp,
  LucideProps,
  ShoppingBag,
  Car,
  Bike,
  HardHat,
  Calculator,
  FileText,
  Code,
  Megaphone,
  Hammer,
  Coffee,
  Briefcase,
  UserRound,
  ChevronDown,
  ArrowUpCircle,
  ArrowUp,
  Zap,
  Sparkles,
  ChevronsLeft,
  Hand,
  BriefcaseBusiness,
} from 'lucide-react-native';
import colors from '@/constants/colors';
import { HomeIcon } from '../icons/home-icon';
import Svg, { Path } from "react-native-svg";



const iconRegistry = {
  // Navigation
  Search,
  Settings,
  User,
  Menu,
  ChevronRight,
  ChevronLeft,
  ChevronsLeft,
  Hand,
  ChevronDown,
  ArrowLeft,
  ArrowLeftCircle,
  NotepadText,
  ArrowUpCircle,
  ArrowUp,

  // Actions
  Bell,
  Heart,
  ShoppingCart,
  X,
  Check,
  Plus,
  Minus,
  Edit,
  Trash2,
  Share2,
  Bookmark,
  Star,
  Copy,
  Download,
  Upload,
  RefreshCw,
  Pin,
  ChevronUp,

  // Communication
  Mail,
  MessageCircle,
  Phone,

  // UI
  AlertCircle,
  Info,
  Eye,
  EyeOff,
  Lock,
  Calendar,
  Camera,
  Filter,
  MapPin,
  Clock,
  MoreVertical,
  MoreHorizontal,
  ExternalLink,

  // Auth
  LogIn,
  LogOut,
  Shield,

  // Stats
  TrendingUp,
  TrendingDown,
  Award,
  Zap,
  Sparkles,

  // Industries / Jobs
  ShoppingBag,
  Car,
  Bike,
  HardHat,
  Calculator,
  FileText,
  Code,
  Megaphone,
  Hammer,
  Coffee,
  Briefcase,
  UserRound,
  BriefcaseBusiness,
} as const;

export type IconName = keyof typeof iconRegistry;
export type BarIconName = keyof typeof iconRegistry;
export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type IconVariant = 'default' | 'primary' | 'secondary' | 'success' | 'danger' | 'warning';
export type IconProps = {
  name: IconName;
  size?: number | IconSize;
  color?: string;
  variant?: IconVariant;
  strokeWidth?: number;
  fill?: string;
};

export type IconButtonProps = IconProps & {
  disabled?: boolean
  onPress?: () => void;
}

export type BarIconProps = {
  name: BarIconName
  color?: string;
}


const sizeMap: Record<IconSize, number> = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 32,
  xl: 40,
};

const variantColorMap: Record<IconVariant, string> = {
  default: colors.default,
  primary: colors.primary,
  secondary: colors.secondary,
  success: colors.success,
  danger: colors.danger,
  warning: colors.warning
};

export function Icon({
  name,
  size = 'md',
  color,
  variant = 'default',
  strokeWidth = 1.5,
  fill = 'none',
}: IconProps) {

  const IconComponent = iconRegistry[name];
  const resolvedSize = typeof size === 'number' ? size : sizeMap[size];
  const resolvedColor = color || variantColorMap[variant];

  if (!IconComponent) {
    return null;
  }

  return (
    <IconComponent
      size={resolvedSize}
      color={resolvedColor}
      strokeWidth={strokeWidth}
      fill={fill}
    />
  );
}

export function IconButton(props: IconButtonProps) {
  const onPressHandler = () => {
    if (props.onPress) props.onPress();
  }
  return (
    <TouchableOpacity
      onPress={onPressHandler}
      disabled={props.disabled}
      activeOpacity={0.8}
    >
      <Icon {...props} />
    </TouchableOpacity>
  )
}

export function TabBarIcon({
  name,
  color
}: BarIconProps) {

  return <HomeIcon color={color} />
  //return <IconComponent color={color} />;
}

