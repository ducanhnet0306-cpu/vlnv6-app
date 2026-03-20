import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { cn } from '@/lib/utils/cn';
import colors from '@/constants/colors';

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'lighter';
  size?: 'sm' | 'md' | 'lg';
  full?: boolean;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
};

const variantStyles = {
  primary: 'bg-primary',
  secondary: 'bg-secondary',
  outline: 'border-2 border-primary bg-transparent',
  lighter: 'bg-transparent',
};

const sizeStyles = {
  sm: 'py-2 px-4',
  md: 'py-3 px-6',
  lg: 'py-4 px-8',
};

const textVariantStyles = {
  primary: 'text-white',
  secondary: 'text-white',
  outline: 'text-primary',
  lighter: 'text-primary',
};

const textSizeStyles = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
};

const baseStyles = 'rounded-2xl items-center justify-center shadow-md active:opacity-80';

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  full = false,
  loading = false,
  disabled = false,
  className,
}: ButtonProps) {

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      className={cn(
        baseStyles,
        variantStyles[variant],
        sizeStyles[size],
        { 
          'opacity-50': disabled,
          'w-full': full
        },
        className
      )}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'outline' || variant === 'lighter' ? colors.primary : colors.white} />
      ) : (
        <Text className={cn(textVariantStyles[variant], textSizeStyles[size], 'font-semibold')}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}