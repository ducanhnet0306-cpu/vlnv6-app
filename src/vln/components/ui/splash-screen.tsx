import React, { useEffect, useRef } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, {
    Easing,
    cancelAnimation,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withTiming,
} from 'react-native-reanimated';

const logo = require('@/assets/images/logo2.png');

interface Props {
    onReady?: () => void;
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    card: {
        width: 210,
        height: 210,
        borderRadius: 46,
        backgroundColor: '#ffffff',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.10,
        shadowRadius: 20,
        elevation: 6,
    },
    logo: {
        width: 200,
        height: 200,
    },
    tagline: {
        marginTop: 15,
        fontSize: 13,
        color: '#6b7280',
        textAlign: 'center',
        letterSpacing: 0.2,
    },
});

function SplashScreenBase({ onReady }: Props) {
    const onReadyRef = useRef(onReady);
    onReadyRef.current = onReady;

    const taglineOpacity = useSharedValue(0);
    const taglineY = useSharedValue(10);

    const taglineStyle = useAnimatedStyle(() => ({
        opacity: taglineOpacity.value,
        transform: [{ translateY: taglineY.value }],
    }));

    useEffect(() => {
        taglineOpacity.value = 0;
        taglineY.value = 10;

        taglineOpacity.value = withDelay(
            200,
            withTiming(1, { duration: 350, easing: Easing.out(Easing.quad) }),
        );
        taglineY.value = withDelay(
            200,
            withTiming(0, { duration: 350, easing: Easing.out(Easing.quad) }),
        );

        const timer = setTimeout(() => {
            onReadyRef.current?.();
        }, 1600);

        return () => {
            cancelAnimation(taglineOpacity);
            cancelAnimation(taglineY);
            clearTimeout(timer);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <View style={styles.container}>
            <View style={styles.card}>
                <Image source={logo} style={styles.logo} resizeMode="contain" />
            </View>
            <Animated.Text style={[styles.tagline, taglineStyle]}>
                {`Việc tìm đúng người - Người tìm đúng việc`}
            </Animated.Text>
        </View>
    );
}

export const SplashScreen = React.memo(SplashScreenBase);

