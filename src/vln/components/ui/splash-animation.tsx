// Refactored SplashAnimation – fix layout + animation sequencing
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Dimensions, Image, StyleSheet, Text, View } from 'react-native';
import Animated, {
    Easing,
    cancelAnimation,
    useAnimatedStyle,
    runOnJS,
    useSharedValue,
    withDelay,
    withTiming,
} from 'react-native-reanimated';
import { Logo } from '@/components/icons/logo';
import { LogoText } from '@/components/icons/logo-text';

const { width } = Dimensions.get('window');

// constants
const LOGO_SIZE = 200;
const LOGO_FINAL_SCALE = 0.28;
const LOGO_TRANSLATE_X = -30;
const GAP = 2;
const LOGO_INITIAL_OFFSET = Math.round(Math.min(Math.max(width * 0.14, 48), 60));

const BRAND = 'Việclàm.net';
const TAGLINE = 'Việc tìm đúng người - Người tìm đúng việc';

// Compute how much the title should slide left to visually tuck closer to the scaled logo
// make it more aggressive so the brand sits closer to the scaled logo
const TITLE_FINAL_OFFSET = -Math.round((LOGO_SIZE * (1 - LOGO_FINAL_SCALE)) / 2) - GAP * 3;

export default function SplashAnimation({ onFinish }: { onFinish: () => void }) {
    const finishedRef = useRef(false);
    const titleMeasuredRef = useRef(false);

    // shared values
    const logoScale = useSharedValue(1);
    const logoX = useSharedValue(LOGO_INITIAL_OFFSET);

    const titleX = useSharedValue(width * 0.9);
    const titleOpacity = useSharedValue(0);

    const subtitleY = useSharedValue(40);
    const subtitleOpacity = useSharedValue(0);

    const containerOpacity = useSharedValue(1);

    const [canStart, setCanStart] = useState(false);

    const safeFinish = useCallback(() => {
        if (finishedRef.current) return;
        finishedRef.current = true;
        onFinish();
    }, [onFinish]);

    const tryStart = useCallback(() => {
        if (titleMeasuredRef.current) {
            setCanStart(true);
        }
    }, []);

    useEffect(() => {
        if (!canStart) return;

        const smoothEase = Easing.bezier(0.22, 1, 0.36, 1);

        // Phase 1: logo move + scale
        logoScale.value = withDelay(
            500,
            withTiming(LOGO_FINAL_SCALE, {
                duration: 560,
                easing: smoothEase,
            })
        );

        logoX.value = withDelay(
            500,
            withTiming(LOGO_TRANSLATE_X, {
                duration: 560,
                easing: smoothEase,
            })
        );

        // Phase 2: title
        // Animate title to a slight negative offset so it "floats" closer to the logo
        titleX.value = withDelay(
            1000,
            withTiming(TITLE_FINAL_OFFSET, { duration: 520, easing: smoothEase })
        );
        titleOpacity.value = withDelay(
            1000,
            withTiming(1, { duration: 520, easing: smoothEase })
        );

        // Phase 3: subtitle
        subtitleY.value = withDelay(
            1400,
            withTiming(0, { duration: 360, easing: Easing.out(Easing.cubic) })
        );
        subtitleOpacity.value = withDelay(
            1400,
            withTiming(1, { duration: 360, easing: Easing.out(Easing.cubic) })
        );

        // fade out
        containerOpacity.value = withDelay(
            2500,
            withTiming(0, { duration: 400 }, (finished) => {
                if (finished) {
                    // Call JS callback from worklet
                    runOnJS(safeFinish)();
                }
            })
        );
        return () => {
            cancelAnimation(logoScale);
            cancelAnimation(logoX);
            cancelAnimation(titleX);
            cancelAnimation(titleOpacity);
            cancelAnimation(subtitleY);
            cancelAnimation(subtitleOpacity);
            cancelAnimation(containerOpacity);
        };
    }, [canStart, safeFinish, logoScale, logoX, titleOpacity, titleX, subtitleOpacity, subtitleY, containerOpacity]);

    useEffect(() => {
        tryStart();
    }, [tryStart]);

    const handleTitleLayout = useCallback(
        (event: { nativeEvent: { layout: { width: number } } }) => {
            if (titleMeasuredRef.current) return;
            titleMeasuredRef.current = true;
            logoX.value = (event.nativeEvent.layout.width + GAP) / 2;
            tryStart();
        },
        [logoX, tryStart]
    );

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
                        <Logo width={LOGO_SIZE} height={LOGO_SIZE} />
                    </Animated.View>

                    <Animated.View style={[styles.title, titleStyle]} onLayout={handleTitleLayout}>
                        <LogoText width={205} height={205} />
                    </Animated.View>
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
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-end',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'center',
    },
    logo: {
        width: LOGO_SIZE,
        height: LOGO_SIZE,
    },
    title: {
        marginLeft: -15,
    },
    subtitle: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        marginTop: -65,
        marginLeft: -30,
        fontSize: 14,
        color: '#666',
    },
});
