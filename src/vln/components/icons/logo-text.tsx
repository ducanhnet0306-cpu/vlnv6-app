import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import LogoTextSvg from '@/assets/images/logo-text.svg';
import { IconProps } from './icon-props';

export const LogoText = ({ width = 30, height = 30, style, fill }: IconProps) => {
    return (
        <LogoTextSvg
            width={width}
            height={height}
            {...(fill ? { fill } : {})}
            style={style as StyleProp<ViewStyle>}
        />
    );
};
