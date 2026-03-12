import React, { memo, useEffect, useState } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { PointerFill } from '@/components/icons/pointer-icon';

const HINT_ICON_SIZE = 40;
const HINT_BASE_TRANSLATE_Y = -12;
const HINT_IDLE_TRANSLATE_X = 0;
const HINT_SWIPE_TRANSLATE_X = -8;
const HINT_SWIPE_OVERSHOOT_X = -9;
const HINT_IDLE_ROTATE_DEG = 0;
const HINT_SWIPE_ROTATE_DEG = -4;
const HINT_SWIPE_OVERSHOOT_ROTATE_DEG = -5;
const HINT_REPEAT_COUNT = 2;
const HINT_PHASE_SETTLE_MS = 300;
const HINT_PHASE_SWIPE_MS = 780;
const HINT_PHASE_OVERSHOOT_MS = 180;
const HINT_PHASE_RETURN_MS = 620;

interface SwipeHandHintProps {
  isEnabled: boolean;
  triggerKey?: number | string;
  className?: string;
  baseTranslateY?: number;
  size?: number;
  repeatCount?: number;
  style?: StyleProp<ViewStyle>;
}

export const SwipeHandHint: React.FC<SwipeHandHintProps> = memo(({
  isEnabled,
  triggerKey,
  className = 'absolute right-0 top-1/2 flex-row items-center',
  baseTranslateY = HINT_BASE_TRANSLATE_Y,
  size = HINT_ICON_SIZE,
  repeatCount = HINT_REPEAT_COUNT,
  style,
}) => {
  const [visible, setVisible] = useState(false);
  const hintOpacity = useSharedValue(0);
  const hintTranslateX = useSharedValue(HINT_IDLE_TRANSLATE_X);
  const hintRotate = useSharedValue(HINT_IDLE_ROTATE_DEG);

  useEffect(() => {
    if (!isEnabled) {
      setVisible(false);
      hintOpacity.value = 0;
      hintTranslateX.value = HINT_IDLE_TRANSLATE_X;
      hintRotate.value = HINT_IDLE_ROTATE_DEG;
      return;
    }

    setVisible(true);
    hintOpacity.value = 1;
    hintTranslateX.value = HINT_IDLE_TRANSLATE_X;
    hintRotate.value = HINT_IDLE_ROTATE_DEG;

    const hideHintImmediately = () => {
      setVisible(false);
      hintOpacity.value = 0;
      hintTranslateX.value = HINT_IDLE_TRANSLATE_X;
      hintRotate.value = HINT_IDLE_ROTATE_DEG;
    };

    hintOpacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: HINT_PHASE_SETTLE_MS, easing: Easing.out(Easing.quad) }),
        withTiming(0.42, { duration: HINT_PHASE_SWIPE_MS, easing: Easing.inOut(Easing.quad) }),
        withTiming(0.32, { duration: HINT_PHASE_OVERSHOOT_MS, easing: Easing.in(Easing.quad) }),
        withTiming(1, { duration: HINT_PHASE_RETURN_MS, easing: Easing.inOut(Easing.quad) })
      ),
      repeatCount,
      false
    );

    hintTranslateX.value = withRepeat(
      withSequence(
        withTiming(HINT_IDLE_TRANSLATE_X, { duration: HINT_PHASE_SETTLE_MS, easing: Easing.out(Easing.quad) }),
        withTiming(HINT_SWIPE_TRANSLATE_X, { duration: HINT_PHASE_SWIPE_MS, easing: Easing.out(Easing.cubic) }),
        withTiming(HINT_SWIPE_OVERSHOOT_X, { duration: HINT_PHASE_OVERSHOOT_MS, easing: Easing.inOut(Easing.quad) }),
        withTiming(HINT_IDLE_TRANSLATE_X, { duration: HINT_PHASE_RETURN_MS, easing: Easing.inOut(Easing.cubic) })
      ),
      repeatCount,
      false,
      (finished) => {
        if (finished) {
          runOnJS(hideHintImmediately)();
        }
      }
    );

    hintRotate.value = withRepeat(
      withSequence(
        withTiming(HINT_IDLE_ROTATE_DEG, { duration: HINT_PHASE_SETTLE_MS, easing: Easing.out(Easing.quad) }),
        withTiming(HINT_SWIPE_ROTATE_DEG, { duration: HINT_PHASE_SWIPE_MS, easing: Easing.out(Easing.cubic) }),
        withTiming(HINT_SWIPE_OVERSHOOT_ROTATE_DEG, { duration: HINT_PHASE_OVERSHOOT_MS, easing: Easing.inOut(Easing.quad) }),
        withTiming(HINT_IDLE_ROTATE_DEG, { duration: HINT_PHASE_RETURN_MS, easing: Easing.inOut(Easing.cubic) })
      ),
      repeatCount,
      false
    );

    return () => {
      hintOpacity.value = 0;
      hintTranslateX.value = HINT_IDLE_TRANSLATE_X;
      hintRotate.value = HINT_IDLE_ROTATE_DEG;
    };
  }, [isEnabled, triggerKey, repeatCount, hintOpacity, hintTranslateX, hintRotate]);

  const hintAnimatedStyle = useAnimatedStyle(() => ({
    opacity: hintOpacity.value,
    transform: [
      { translateY: baseTranslateY },
      { translateX: hintTranslateX.value },
      { rotate: `${hintRotate.value}deg` },
    ],
  }), [baseTranslateY]);

  if (!visible) return null;

  return (
    <Animated.View className={className} style={[hintAnimatedStyle, style]} pointerEvents="none">
      <PointerFill width={size} height={size} />
    </Animated.View>
  );
});
