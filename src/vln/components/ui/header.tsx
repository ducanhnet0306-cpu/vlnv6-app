import React, { ReactElement } from "react"
import {
  GestureResponderEvent,
  Platform,
  StyleSheet,
  TextStyle,
  TouchableOpacity,
  TouchableOpacityProps,
  View,
  ViewStyle
} from "react-native"
import Animated from 'react-native-reanimated'
import { EdgeInsets } from "react-native-safe-area-context"
import { Icon, IconName } from "./icon"
import { Text } from "./themed"
import colors from "@/constants/colors"
import { useSafeBack } from '@/hooks/use-safe-back';

const MIN_HEIGHT = Platform.select({ ios: 44, android: 56, default: 56 });
const hitSlop = { top: 30, bottom: 10, left: 10, right: 10 };
const AnimatedText = Animated.createAnimatedComponent(Text);

export type StatusBarStyle = 'dark' | 'light' | 'auto';
export type HeaderThemeStyle = 'brand' | 'animatedBrand' | 'transparent' | 'white'


interface HeaderThemeConfig {
  bg: [string, string];
  color: [string, string];
  status: [StatusBarStyle, StatusBarStyle];
}

interface HeaderThemeConfigs {
  [key: string]: HeaderThemeConfig;
}

export const headerThemeConfigs: HeaderThemeConfigs = {
  brand: {
    bg: [colors.brand, colors.brand],
    color: [colors.white, colors.white],
    status: ['light', 'light']
  },
  animatedBrand: {
    bg: [colors.brand, colors.white],
    color: [colors.white, colors.darkest],
    status: ['light', 'dark']
  },
  transparent: {
    bg: [colors.transparent, colors.white],
    color: [colors.darkest, colors.darkest],
    status: ['dark', 'dark']
  },
  white: {
    bg: [colors.white, colors.white],
    color: [colors.darkest, colors.darkest],
    status: ['dark', 'dark']
  }
}

export interface HeaderActionProps {
  text?: string
  icon?: IconName
  iconColor?: string
  color?: string
  style?: any
  disabled?: boolean
  transparent?: boolean
  animated?: boolean
  animatedColor?: string
  className?: TouchableOpacityProps['className']
  onPress?: () => void
  ActionComponent?: ReactElement
}

export interface HeaderProps {
  headerStyle: ViewStyle,
  textStyle?: TextStyle;
  header1Style: ViewStyle,
  header2Style: ViewStyle,
  insets: EdgeInsets;
  title?: string;
  animated?: boolean;
  animatedColor?: string;
  left?: HeaderActionProps
  right?: HeaderActionProps
  renderFilter?: () => React.ReactNode;
  onFilterChanged?: (filters: any) => void;
}

function HeaderAction(props: HeaderActionProps) {
  const { text, icon, iconColor, transparent, className, disabled, animated, animatedColor, onPress, ActionComponent } = props

  const onPressHandler = (e: GestureResponderEvent) => {
    if (onPress) onPress();
  }

  if (ActionComponent) return ActionComponent

  const resolvedColor = animated ? animatedColor || colors.darkest : iconColor;
  const fill = transparent && !animated ? colors.lighter : colors.transparent;
  const transparentStyle = { opacity: transparent && !animated ? 0.6 : 1 };

  return (
    <TouchableOpacity
      className={className}
      style={[styles.headerActionContainer, transparentStyle]}
      onPress={onPressHandler}
      disabled={disabled}
      activeOpacity={0.8}
      hitSlop={hitSlop}
    >
      {icon && (
        <Icon
          name={icon}
          size={32}
          strokeWidth={1}
          color={resolvedColor}
          fill={fill}
        />
      )}
      {text && (
        <AnimatedText size="md" style={props.style}>
          {text}
        </AnimatedText>
      )}
    </TouchableOpacity>
  )
}

export function Header(props: HeaderProps) {
  const { textStyle, title, left, right, animated, animatedColor, renderFilter } = props;
  const { goBack } = useSafeBack();

  return (
    <Animated.View style={[styles.header, props.headerStyle]}>
      <Animated.View style={[styles.header1, props.header1Style]} >
        <View style={styles.header1Content}>
          {left && (
            <HeaderAction {...left} style={textStyle} animated={animated} animatedColor={animatedColor} onPress={goBack} />
          )}
          <AnimatedText style={[styles.title, textStyle]}>
            {title}
          </AnimatedText>
          {right ?
            (
              <HeaderAction {...right} style={textStyle} />
            )
            : (<View />)
          }
        </View>
      </Animated.View>

      <Animated.View style={[styles.header2, props.header2Style]}>
        {renderFilter && renderFilter()}
      </Animated.View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  header: {
    width: '100%',
    flex: 1,
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingTop: 0,
    paddingBottom: 2,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
    backgroundColor: colors.white
  },
  header1: {
    width: '100%',
    backgroundColor: colors.white,
    zIndex: 10
  },
  header2: {
    width: '100%',
    flex: 1,
    alignItems: "flex-end",
    backgroundColor: colors.white,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  header1Content: {
    height: MIN_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff'
  },
  headerActionContainer: {
    maxWidth: 70,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    zIndex: 2,
    padding: 6,
    marginLeft: -6,
  }
});