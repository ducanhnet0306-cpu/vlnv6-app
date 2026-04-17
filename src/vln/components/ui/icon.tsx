import colors from '@/constants/colors';
import {
  AlertCircle,
  ArrowLeft,
  ArrowLeftCircle,
  ArrowUp,
  ArrowUpCircle,
  ArrowUpDown,
  Award,
  Bell,
  Bike,
  Bookmark,
  Briefcase,
  BriefcaseBusiness,
  Calculator,
  Calendar,
  CalendarDays,
  Camera,
  Car,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronUp,
  Clock,
  Code,
  Coffee,
  Copy,
  Download,
  Edit,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Filter,
  Flag,
  GraduationCap,
  Hammer,
  Hand,
  HardHat,
  Heart,
  Info,
  Layers,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Megaphone,
  Menu,
  MessageCircle,
  MessageCircleMore,
  Minus,
  MoreHorizontal,
  MoreVertical,
  NotepadText,
  Phone,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Share2,
  Shield,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Trash2,
  TrendingDown,
  TrendingUp,
  Upload,
  User,
  UserRound,
  UsersRound,
  VenusAndMars,
  X,
  Zap,
  BadgeCheck,
  Banknote,
  BadgeDollarSign,
  UserSearch,
  Clock4,
  Funnel,
} from 'lucide-react-native';
import { AdjustmentsHorizontalIcon } from 'react-native-heroicons/outline';
import React from 'react';
import { TouchableOpacity } from 'react-native';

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
  Flag,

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
  ArrowUpDown,

  // Communication
  Mail,
  MessageCircle,
  Phone,
  MessageCircleMore,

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
  BadgeCheck,
  Clock4,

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
  GraduationCap,
  CalendarDays,
  VenusAndMars,
  Layers,
  UsersRound,
  Banknote,
  BadgeDollarSign,
  UserSearch,
  AdjustmentsHorizontalIcon,
  Funnel,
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
