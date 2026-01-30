import React from 'react';
import { Text as DefaultText, View as DefaultView } from 'react-native';
import { cn } from '@/lib/utils/cn';

export type TextProps = {
  size?: 'xs' | 'sm' | 'md' | 'lg';

} & DefaultText['props'];

export type ViewProps = DefaultView['props'];

const textSizeStyles = {
  xs: 'text-xs',
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
};

export function Text({ size = 'md', className, ...rest }: TextProps) {
  return <DefaultText className={cn(textSizeStyles[size], className)} {...rest} />;
}

export function View(props: ViewProps) {
  const { className, ...otherProps } = props;

  return <DefaultView className={cn(className)} {...otherProps} />;
}
