import { StatusBar, StatusBarProps } from "expo-status-bar"
import React, { ReactElement, useCallback, useRef, useState } from "react"
import {
  Alert,
  GestureResponderEvent,
  KeyboardAvoidingView,
  KeyboardAvoidingViewProps,
  LayoutChangeEvent,
  Platform,
  ScrollViewProps,
  StyleProp,
  StyleSheet,
  TouchableOpacity,
  TouchableOpacityProps,
  View,
  ViewStyle,
} from "react-native"
import Animated, {
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  interpolate,
  interpolateColor,
  useAnimatedRef,
  Extrapolation,
} from 'react-native-reanimated'
import { ExtendedEdge, useSafeAreaInsetsStyle } from "@/hooks/use-safe-area"
import { isIOS } from "@/lib/utils/platform"
import { EdgeInsets, useSafeAreaInsets } from "react-native-safe-area-context"
import { Icon, IconName } from "./icon"
import { Text } from "./themed"
import colors from "@/constants/colors"
import { scheduleOnRN } from "react-native-worklets"
import { useSafeBack } from '@/hooks/use-safe-back';

const HEADER_MAX_HEIGHT = 120;
const HEADER_MIN_HEIGHT = 56;
const HEADER_HEIGHT = Platform.select({ ios: 44, android: 56, default: 56 });
const STATUS_BAR_THRESHOLD = 70;

const AnimatedText = Animated.createAnimatedComponent(Text);
type StatusBarStyle = 'dark' | 'light' | 'auto';
export type HeaderThemeStyle = 'brand' | 'animatedBrand' | 'transparent' | 'white'

interface HeaderStyle {
  height: number;
  color?: string;
  backgroundColor?: string;
  paddingTop?: number
}

interface HeaderTextStyle {
  fontSize?: number;
  color?: string;
}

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
  headerStyle: HeaderStyle;
  textStyle?: HeaderTextStyle;
  insets: EdgeInsets;
  title?: string;
  animated?: boolean;
  animatedColor?: string;
  left?: HeaderActionProps
  right?: HeaderActionProps
}

interface BaseScreenProps {
  headerShown: boolean,
  /**
   * Children components.
   */
  children?: React.ReactNode
  /**
   * Style for the outer content container useful for padding & margin.
   */
  style?: StyleProp<ViewStyle>
  /**
   * Style for the inner content container useful for padding & margin.
   */
  contentContainerStyle?: StyleProp<ViewStyle>
  /**
   * Override the default edges for the safe area.
   */
  safeAreaEdges?: ExtendedEdge[]
  /**
   * Background color
   */
  backgroundColor?: string
  /**
   * Status bar setting. Defaults to dark.
   */
  statusBarStyle?: StatusBarStyle
  /**
   * By how much should we offset the keyboard? Defaults to 0.
   */
  keyboardOffset?: number
  /**
   * Pass any additional props directly to the StatusBar component.
   */
  StatusBarProps?: StatusBarProps
  /**
   * Pass any additional props directly to the KeyboardAvoidingView component.
   */
  KeyboardAvoidingViewProps?: KeyboardAvoidingViewProps
}

interface FixedScreenProps extends BaseScreenProps {
  preset?: "fixed"
}

interface ScrollScreenProps extends BaseScreenProps {
  preset?: "scroll"
  /**
   * Should keyboard persist on screen tap. Defaults to handled.
   * Only applies to scroll preset.
   */
  keyboardShouldPersistTaps?: "handled" | "always" | "never"
  /**
   * Pass any additional props directly to the ScrollView component.
   */
  ScrollViewProps?: ScrollViewProps

  headerTheme: HeaderThemeStyle
  headerTitle?: string
  headerLeft?: HeaderActionProps
  headerRight?: HeaderActionProps
  full?: boolean
}

interface AutoScreenProps extends Omit<ScrollScreenProps, "preset"> {
  preset?: "auto"
  /**
   * Threshold to trigger the automatic disabling/enabling of scroll ability.
   * Defaults to `{ percent: 0.92 }`.
   */
  scrollEnabledToggleThreshold?: { percent?: number; point?: number }
}

export type ScreenProps = ScrollScreenProps | FixedScreenProps | AutoScreenProps

function isNonScrolling(preset?: ScreenProps["preset"]) {
  return !preset || preset === "fixed"
}

function useAutoPreset(props: AutoScreenProps) {
  const { preset, scrollEnabledToggleThreshold } = props
  const { percent = 0.92, point = 0 } = scrollEnabledToggleThreshold || {}

  const scrollViewHeight = useRef<null | number>(null)
  const scrollViewContentHeight = useRef<null | number>(null)
  const [scrollEnabled, setScrollEnabled] = useState(true)

  function updateScrollState() {
    if (scrollViewHeight.current === null || scrollViewContentHeight.current === null) return

    // check whether content fits the screen then toggle scroll state according to it
    const contentFitsScreen = (function () {
      if (point) {
        return scrollViewContentHeight.current < scrollViewHeight.current - point
      } else {
        return scrollViewContentHeight.current < scrollViewHeight.current * percent
      }
    })()

    // content is less than the size of the screen, so we can disable scrolling
    if (scrollEnabled && contentFitsScreen) setScrollEnabled(false)

    // content is greater than the size of the screen, so let's enable scrolling
    if (!scrollEnabled && !contentFitsScreen) setScrollEnabled(true)
  }

  function onContentSizeChange(w: number, h: number) {
    // update scroll-view content height
    scrollViewContentHeight.current = h
    updateScrollState()
  }

  function onLayout(e: LayoutChangeEvent) {
    const { height } = e.nativeEvent.layout
    // update scroll-view  height
    scrollViewHeight.current = height
    updateScrollState()
  }

  // update scroll state on every render
  if (preset === "auto") updateScrollState()

  return {
    scrollEnabled: preset === "auto" ? scrollEnabled : true,
    onContentSizeChange,
    onLayout,
  }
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
  const { headerStyle, textStyle, title, left, right, animated, animatedColor } = props;
  const { goBack } = useSafeBack();

  return (
    <Animated.View style={[styles.headerContainer, headerStyle]}>
      <View style={styles.headerContent}>
        {left && (
          <HeaderAction {...left} style={textStyle} animated={animated} animatedColor={animatedColor} onPress={goBack} />
        )}
        <AnimatedText style={[styles.headerTitle, textStyle]}>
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
  )
}

function ScreenWithoutScrolling(props: ScreenProps) {
  const { style, contentContainerStyle, children } = props
  return (
    <>
      <StatusBar animated style={props.statusBarStyle} {...props.StatusBarProps} />
      <View style={[styles.container, style]}>
        <View style={[styles.contentContainer, contentContainerStyle]}>{children}</View>
      </View>

    </>
  )
}

function ScreenWithScrolling(props: ScreenProps) {
  const {
    headerShown = false,
    children,
    keyboardShouldPersistTaps = "handled",
    contentContainerStyle,
    style,
    ScrollViewProps,
    headerTheme = 'animatedBrand',
    headerTitle,
    headerLeft,
    headerRight,
    full
  } = props as ScrollScreenProps

  const headerConfig = headerThemeConfigs[headerTheme];

  const insets = useSafeAreaInsets();
  const scrollY = useSharedValue(0);
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const { scrollEnabled, onContentSizeChange, onLayout } = useAutoPreset(props as AutoScreenProps);
  const [statusBarStyle, setStatusBarStyle] = useState<StatusBarStyle>(headerConfig.status[0]);
  const [animated, setAnimated] = useState<boolean>(false);

  const updateStatusBar = useCallback((toggle: boolean) => {
    const newStyle: StatusBarStyle = (toggle ? headerConfig.status[1] : headerConfig.status[0]);
    if (statusBarStyle !== newStyle) {
      setStatusBarStyle(newStyle);
    }
    if (animated != toggle) {
      setAnimated(toggle);
    }
  }, [statusBarStyle, animated]);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      const offset = e.contentOffset.y;
      scrollY.value = offset;

      if (offset > STATUS_BAR_THRESHOLD) {
        scheduleOnRN(updateStatusBar, true);
      } else {
        scheduleOnRN(updateStatusBar, false);
      }
    }
  });

  const headerStyle = useAnimatedStyle(() => {
    const height1 = interpolate(
      scrollY.value,
      [0, 100],
      [HEADER_MAX_HEIGHT + insets.top, HEADER_MIN_HEIGHT + insets.top],
      Extrapolation.CLAMP
    );

    const backgroundColor = interpolateColor(
      scrollY.value,
      [0, 100],
      [headerConfig.bg[0], headerConfig.bg[1]]
    );

    return {
      height: HEADER_HEIGHT + insets.top,
      paddingTop: insets.top,
      height1,
      backgroundColor
    };
  });

  const headerTextStyle = useAnimatedStyle(() => {
    const color = interpolateColor(
      scrollY.value,
      [0, 100],
      [headerConfig.color[0], headerConfig.color[1]]
    );

    return {
      color
    };
  });

  const contentStyle: ViewStyle = headerShown && !full ? { paddingTop: HEADER_HEIGHT + insets.top } : {};

  return (
    <>
      <StatusBar animated style={statusBarStyle} {...props.StatusBarProps} />

      {headerShown && (
        <Header
          title={headerTitle}
          left={headerLeft}
          right={headerRight}
          headerStyle={headerStyle}
          textStyle={headerTextStyle}
          animated={animated}
          animatedColor={headerConfig.color[1]}
          insets={insets}
        />
        // <Animated.View style={[styles.headerContainer, headerStyle]}>
        //   <View style={styles.headerContent}>
        //     {headerLeft && (
        //       <HeaderAction {...headerLeft} style={headerTextStyle} animated={animated} animatedColor={headerConfig.color[1]} onPress={goBack} />
        //     )}
        //     <AnimatedText style={[styles.headerTitle, headerTextStyle]}>
        //       {headerTitle}
        //     </AnimatedText>
        //     {headerRight ?
        //       (
        //         <HeaderAction {...headerRight} style={headerTextStyle} />
        //       )
        //       : (<View />)
        //     }
        //   </View>
        // </Animated.View>
      )}

      <Animated.ScrollView
        ref={scrollRef}
        scrollEventThrottle={16}
        {...{ keyboardShouldPersistTaps, scrollEnabled }}
        {...ScrollViewProps}
        nestedScrollEnabled={true}
        showsVerticalScrollIndicator={false}
        onLayout={(e) => {
          onLayout(e)
          ScrollViewProps?.onLayout?.(e)
        }}
        onContentSizeChange={(w: number, h: number) => {
          onContentSizeChange(w, h)
          ScrollViewProps?.onContentSizeChange?.(w, h)
        }}
        style={[styles.container, ScrollViewProps?.style, style, contentStyle]}
        contentContainerStyle={[
          styles.contentContainer,
          ScrollViewProps?.contentContainerStyle,
          contentContainerStyle,
        ]}
        onScroll={scrollHandler}
      >
        {children}
      </Animated.ScrollView>
    </>
  )
}

export function Screen(props: ScreenProps) {
  const {
    backgroundColor = "#ffffff",
    KeyboardAvoidingViewProps,
    keyboardOffset = 0,
    safeAreaEdges
  } = props

  const $containerInsets = useSafeAreaInsetsStyle(safeAreaEdges)

  return (
    <View style={[styles.container, { backgroundColor }, $containerInsets]}>
      <KeyboardAvoidingView
        behavior={isIOS ? "padding" : undefined}
        keyboardVerticalOffset={keyboardOffset}
        {...KeyboardAvoidingViewProps}
        style={[styles.keyboardAvoidingView, KeyboardAvoidingViewProps?.style]}
      >
        {isNonScrolling(props.preset) ? (
          <ScreenWithoutScrolling {...props} />
        ) : (
          <ScreenWithScrolling {...props} />
        )}
      </KeyboardAvoidingView>
    </View>
  )
}

const hitSlop = { top: 30, bottom: 10, left: 10, right: 10 };

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: "100%",
    width: "100%",
  },
  contentContainer: {
    justifyContent: "flex-start",
    alignItems: "stretch",
    paddingBottom: 40
  },
  headerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  headerContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8
  },
  headerTitle: {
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
  },
  keyboardAvoidingView: {
    flex: 1
  }
});