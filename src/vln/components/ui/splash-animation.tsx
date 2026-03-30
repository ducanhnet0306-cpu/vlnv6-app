// Refactored SplashAnimation – fix layout + animation sequencing

import React, { useEffect } from 'react';
import { Dimensions, Image, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  runOnJS,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const LOGO = require('@/assets/images/logo3.png');

// constants
const LOGO_SIZE = 150;
const LOGO_FINAL_SCALE = 0.8;
const LOGO_TRANSLATE_X = -50;
const GAP = 0;

const BRAND = 'Việclàm.net';
const TAGLINE = 'Việc tìm đúng người - Người tìm đúng việc';

export default function SplashAnimation({ onFinish }: { onFinish: () => void }) {
  // shared values
  const logoScale = useSharedValue(1);
  const logoX = useSharedValue(0);

  const titleX = useSharedValue(width);
  const titleOpacity = useSharedValue(0);

  const subtitleY = useSharedValue(40);
  const subtitleOpacity = useSharedValue(0);

  const containerOpacity = useSharedValue(1);

  useEffect(() => {
    // Phase 1: logo move + scale
    logoScale.value = withDelay(
      500,
      withTiming(LOGO_FINAL_SCALE, {
        duration: 500,
        easing: Easing.out(Easing.cubic),
      })
    );

    logoX.value = withDelay(
      500,
      withTiming(LOGO_TRANSLATE_X, {
        duration: 500,
        easing: Easing.out(Easing.cubic),
      })
    );

    // Phase 2: title
    titleX.value = withDelay(
      1000,
      withTiming(0, { duration: 400 })
    );
    titleOpacity.value = withDelay(
      1000,
      withTiming(1, { duration: 400 })
    );

    // Phase 3: subtitle
    subtitleY.value = withDelay(
      1400,
      withTiming(0, { duration: 400 })
    );
    subtitleOpacity.value = withDelay(
      1400,
      withTiming(1, { duration: 400 })
    );

    // fade out
    containerOpacity.value = withDelay(
      2500,
      withTiming(0, { duration: 400 }, (finished) => {
        if (finished) {
          // Call JS callback from worklet
          try {
            runOnJS(onFinish)();
          } catch (e) {
            onFinish && onFinish();
          }
        }
      })
    );
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: logoX.value },
      { scale: logoScale.value },
    ],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: titleX.value }],
    opacity: titleOpacity.value,
  }));

  const subtitleStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: subtitleY.value }],
    opacity: subtitleOpacity.value,
  }));

  const containerStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value,
  }));

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <View style={styles.centerWrapper}>
        <View style={styles.row}>
          <Animated.View style={logoStyle}>
            <Image source={LOGO} style={styles.logo} resizeMode="contain" />
          </Animated.View>

          <Animated.Text style={[styles.title, titleStyle]}>
            {BRAND}
          </Animated.Text>
        </View>

        <Animated.Text style={[styles.subtitle, subtitleStyle]}>
          {TAGLINE}
        </Animated.Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F8FF',
  },
  centerWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
  },
  title: {
    marginLeft: GAP,
    fontSize: 24,
    fontWeight: '700',
    color: '#1A3C8F',
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
  },
});
