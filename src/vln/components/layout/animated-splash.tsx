// components/animated-splash.tsx
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

type Props = {
    onFinish: () => void;
};

export function AnimatedSplash({ onFinish }: Props) {
    const logoScale = useRef(new Animated.Value(0.8)).current;
    const logoOpacity = useRef(new Animated.Value(0)).current;
    const containerOpacity = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        // Phase 1: Logo xuất hiện + scale up
        Animated.parallel([
            Animated.timing(logoOpacity, {
                toValue: 1,
                duration: 400,
                useNativeDriver: true,
            }),
            Animated.spring(logoScale, {
                toValue: 1,
                friction: 8,
                tension: 40,
                useNativeDriver: true,
            }),
        ]).start(() => {
            // Phase 2: Giữ 1000ms
            setTimeout(() => {
                // Phase 3: Fade out toàn màn hình
                Animated.timing(containerOpacity, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }).start(onFinish);
            }, 1000);
        });
    }, [onFinish]);

    return (
        <Animated.View style={[styles.container, { opacity: containerOpacity }]}>
            <LinearGradient
                colors={["#F3F7FB", "#FFFFFF"]}
                start={[0, 0]}
                end={[0, 1]}
                style={StyleSheet.absoluteFill}
            />
            <Animated.Image
                source={require('../../assets/images/logo-vln.png')}
                style={[
                    styles.logo,
                    {
                        opacity: logoOpacity,
                        transform: [{ scale: logoScale }],
                    },
                ]}
                resizeMode="contain"
            />
            <Animated.Text style={[styles.tagline, { opacity: logoOpacity }]}>
                Việc tìm đúng người - Người tìm đúng việc
            </Animated.Text>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 999,
    },
    logo: {
        width: 220,
        height: 88,
    },
    tagline: {
        marginTop: 12,
        color: '#9aa4b3',
        fontSize: 13,
        fontFamily: 'Inter-Regular',
    },
});