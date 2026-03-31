import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import LogoSvg from '@/assets/images/logox.svg';
import { IconProps } from './icon-props';

export const Logo = ({ width = 150, height = 150, style, fill }: IconProps) => {
  return (
    <LogoSvg
      width={width}
      height={height}
      {...(fill ? { fill } : {})}
      style={style as StyleProp<ViewStyle>}
    />
  );
};
