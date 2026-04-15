import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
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

// Hằng số cấu hình.
const LOGO_SIZE = 200;
const LOGO_FINAL_SCALE = 0.28;
const LOGO_TRANSLATE_X = -30;
const GAP = 2;
const LOGO_INITIAL_OFFSET = Math.round(Math.min(Math.max(width * 0.14, 48), 60));
const TAGLINE = 'Việc tìm đúng người - Người tìm đúng việc';

// Tính offset cuối cùng cho title để kéo gần logo hơn.
const TITLE_FINAL_OFFSET = -Math.round((LOGO_SIZE * (1 - LOGO_FINAL_SCALE)) / 2) - GAP * 3;

// Kiểu: đặt lên trên để dễ đọc và tránh tìm kiếm lộn xộn.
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

export default function SplashAnimation({ onFinish }: { onFinish: () => void }) {
    const finishedRef = useRef(false);
    const titleMeasuredRef = useRef(false);

    // Giá trị chia sẻ cho animation.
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

        // Pha 1: dịch logo và thu phóng.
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

        // Pha 2: Tiêu đề.
        // Tiêu đề được animate về một offset âm nhỏ để dịch sát logo hơn.
        titleX.value = withDelay(
            1000,
            withTiming(TITLE_FINAL_OFFSET, { duration: 520, easing: smoothEase })
        );
        titleOpacity.value = withDelay(
            1000,
            withTiming(1, { duration: 520, easing: smoothEase })
        );

        // Pha 3: Phụ đề.
        subtitleY.value = withDelay(
            1400,
            withTiming(0, { duration: 360, easing: Easing.out(Easing.cubic) })
        );
        subtitleOpacity.value = withDelay(
            1400,
            withTiming(1, { duration: 360, easing: Easing.out(Easing.cubic) })
        );

        // Fade out: ẩn toàn bộ container.
        containerOpacity.value = withDelay(
            2500,
            withTiming(0, { duration: 400 }, (finished) => {
                if (finished) {
                    // Gọi callback JS từ worklet khi animation hoàn tất.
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


