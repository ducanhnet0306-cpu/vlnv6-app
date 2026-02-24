import React from 'react';
import { Text as DefaultText, View as DefaultView } from 'react-native';
import { cn } from '@/lib/utils/cn';

type ThemeColorProps = {
  lightColor?: string;
  darkColor?: string;
};

export type TextProps = {
  size?: 'xs' | 'sm' | 'md' | 'lg';
} & ThemeColorProps & DefaultText['props'];

export type ViewProps = ThemeColorProps & DefaultView['props'];

const textSizeStyles = {
  xs: 'text-xs',
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
};

export function Text({ size = 'md', className, lightColor, darkColor, ...rest }: TextProps) {
  return <DefaultText className={cn(textSizeStyles[size], className)} {...rest} />;
}

export function View(props: ViewProps) {
  const { className, lightColor, darkColor, ...otherProps } = props;

  return <DefaultView className={cn(className)} {...otherProps} />;
}
