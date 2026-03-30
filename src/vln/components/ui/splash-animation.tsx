/**
 * SplashAnimation – Animated splash screen for Việclàm.net
 *
 * Timeline (total ~3.5s):
 *  Phase 0  t=0       Static: only logo-3, texts hidden
 *  Phase 1  t=0→1000  Hold logo centred
 *  Phase 2  t=1000→1800  Logo shrink + slide left
 *  Phase 3  t=1600→2400  Brand chars appear right→left
 *  Phase 4  after last char+100ms  Tagline slide up + fade in
 *  Phase 5  t=3000→3400  Full screen fade out → onFinish()
 */

import React, {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import {
    AccessibilityInfo,
    AppState,
    AppStateStatus,
    Image,
    Platform,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import Animated, {
    cancelAnimation,
    Easing,
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';

// ─── Assets ─────────────────────────────────────────────────
const LOGO = require('@/assets/images/logo3.png');

// ─── Constants ───────────────────────────────────────────────
/** Initial logo size (Phase 0–1) */
const LOGO_FULL_W = 90;
const LOGO_FULL_H = 120;

/** Final logo size (Phase 2+) */
const LOGO_SMALL_W = 27;
const LOGO_SMALL_H = 36;

/** How far left the logo moves from screen centre during Phase 2 */
const LOGO_TRANSLATE_X = -50;

/** Gap between logo and brand text */
const LOGO_TEXT_GAP = 12;

const BRAND_MAIN = 'Việclàm';
const BRAND_SUFFIX = '.net';
const BRAND_FULL = BRAND_MAIN + BRAND_SUFFIX;
const TAGLINE = 'Việc tìm đúng người - Người tìm đúng việc';

const PHASE2_START = 1000;
const PHASE2_DUR = 800;
const PHASE3_START = 1600; // overlaps Phase 2 by 200ms
const CHAR_DUR = 300;
const CHAR_DELAY_STEP = 60;
const PHASE5_START = 3000;
const PHASE5_DUR = 400;

const BRAND_COLOR = '#1A3C8F';
const TAGLINE_COLOR = '#666666';
const BG_COLOR = '#F5F8FF';

const fontFamily = Platform.select({ ios: 'System', android: 'sans-serif' });

// ─── Types ────────────────────────────────────────────────────
export interface SplashAnimationProps {
    onFinish: () => void;
}

// ─── CharItem: one animated character ────────────────────────
interface CharItemProps {
    char: string;
    index: number;         // position from LEFT in the final string
    total: number;         // total chars count
    startDelay: number;    // absolute delay (ms) for this char
    isBrand: boolean;      // true = BRAND_MAIN style, false = suffx style
}

const CharItem = React.memo<CharItemProps>(({ char, startDelay, isBrand }) => {
    const opacity = useSharedValue(0);
    const tx = useSharedValue(40);

    useEffect(() => {
        opacity.value = withDelay(startDelay, withTiming(1, { duration: CHAR_DUR }));
        tx.value = withDelay(
            startDelay,
            withTiming(0, { duration: CHAR_DUR, easing: Easing.out(Easing.cubic) }),
        );
        return () => {
            cancelAnimation(opacity);
            cancelAnimation(tx);
        };
    }, [opacity, tx, startDelay]);

    const style = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ translateX: tx.value }],
    }));

    return (
        <Animated.Text
            style={[
                isBrand ? styles.brandMain : styles.brandSuffix,
                style,
            ]}
        >
            {char}
        </Animated.Text>
    );
});
CharItem.displayName = 'CharItem';

// ─── SplashAnimation ─────────────────────────────────────────
export default function SplashAnimation({ onFinish }: SplashAnimationProps) {
    const insets = useSafeAreaInsets();
    const finishedRef = useRef(false);
    const logoLoadedRef = useRef(false);
    const [imageReady, setImageReady] = useState(false);

    // ── Shared values ──────────────────────────────────────────
    const logoW = useSharedValue(LOGO_FULL_W);
    const logoH = useSharedValue(LOGO_FULL_H);
    const logoTx = useSharedValue(0);        // horizontal offset from row centre
    const screenOpacity = useSharedValue(1);
    const taglineOpacity = useSharedValue(0);
    const taglineTy = useSharedValue(30);

    // ── Collect all shared values for cleanup ─────────────────
    const allValues = useMemo(
        () => [logoW, logoH, logoTx, screenOpacity, taglineOpacity, taglineTy],
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [],
    );

    const safeFinish = useCallback(() => {
        if (finishedRef.current) return;
        finishedRef.current = true;
        onFinish();
    }, [onFinish]);

    // ── Accessibility: reduce motion ───────────────────────────
    const [reduceMotion, setReduceMotion] = useState(false);
    useEffect(() => {
        AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
        const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
        return () => sub.remove();
    }, []);

    // ── AppState: skip to end if app goes background ───────────
    useEffect(() => {
        const handleAppState = (next: AppStateStatus) => {
            if (next === 'background' || next === 'inactive') {
                allValues.forEach(cancelAnimation);
                safeFinish();
            }
        };
        const sub = AppState.addEventListener('change', handleAppState);
        return () => sub.remove();
    }, [allValues, safeFinish]);

    // ── Cleanup on unmount ─────────────────────────────────────
    useEffect(() => {
        return () => { allValues.forEach(cancelAnimation); };
    }, [allValues]);

    // ── Start animation after image is ready ──────────────────
    useEffect(() => {
        if (!imageReady) return;

        if (reduceMotion) {
            // Skip to final state, show briefly, then finish
            logoW.value = LOGO_SMALL_W;
            logoH.value = LOGO_SMALL_H;
            logoTx.value = LOGO_TRANSLATE_X;
            taglineOpacity.value = 1;
            taglineTy.value = 0;
            const t = setTimeout(safeFinish, 500);
            return () => clearTimeout(t);
        }

        // Phase 2 – logo transform
        logoW.value = withDelay(
            PHASE2_START,
            withTiming(LOGO_SMALL_W, { duration: PHASE2_DUR, easing: Easing.out(Easing.cubic) }),
        );
        logoH.value = withDelay(
            PHASE2_START,
            withTiming(LOGO_SMALL_H, { duration: PHASE2_DUR, easing: Easing.out(Easing.cubic) }),
        );
        logoTx.value = withDelay(
            PHASE2_START,
            withTiming(LOGO_TRANSLATE_X, { duration: PHASE2_DUR, easing: Easing.out(Easing.cubic) }),
        );

        // Phase 4 – tagline (calculated: after last char finishes + 100ms)
        const lastCharDelay = PHASE3_START + (BRAND_FULL.length - 1) * CHAR_DELAY_STEP;
        const taglineStart = lastCharDelay + CHAR_DUR + 100;
        taglineOpacity.value = withDelay(
            taglineStart,
            withTiming(1, { duration: 400, easing: Easing.out(Easing.ease) }),
        );
        taglineTy.value = withDelay(
            taglineStart,
            withTiming(0, { duration: 400, easing: Easing.out(Easing.ease) }),
        );

        // Phase 5 – fade out the entire screen then call onFinish
        screenOpacity.value = withDelay(
            PHASE5_START,
            withTiming(0, { duration: PHASE5_DUR, easing: Easing.in(Easing.ease) }, (finished) => {
                if (finished) runOnJS(safeFinish)();
            }),
        );

        // Fallback timer in case worklet callback doesn't fire
        const fallback = setTimeout(safeFinish, PHASE5_START + PHASE5_DUR + 300);
        return () => clearTimeout(fallback);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [imageReady, reduceMotion]);

    // ── Animated styles ────────────────────────────────────────
    const logoStyle = useAnimatedStyle(() => ({
        width: logoW.value,
        height: logoH.value,
        transform: [{ translateX: logoTx.value }],
    }));

    const screenStyle = useAnimatedStyle(() => ({
        opacity: screenOpacity.value,
    }));

    const taglineStyle = useAnimatedStyle(() => ({
        opacity: taglineOpacity.value,
        transform: [{ translateY: taglineTy.value }],
    }));

    // ── Image onLoad ──────────────────────────────────────────
    const handleImageLoad = useCallback(() => {
        if (logoLoadedRef.current) return;
        logoLoadedRef.current = true;
        SplashScreen.hideAsync().catch(() => { });
        setImageReady(true);
    }, []);

    // ── Brand chars ────────────────────────────────────────────
    const brandChars = useMemo(() => {
        // Characters animate from right to left visually:
        // rightmost char gets delay 0, leftmost gets delay (N-1)*step
        const total = BRAND_FULL.length;
        return BRAND_FULL.split('').map((char, i) => {
            // reverse delay: last char in string appears first from the right
            const reverseIndex = total - 1 - i;
            const startDelay = PHASE3_START + reverseIndex * CHAR_DELAY_STEP;
            const isBrand = i < BRAND_MAIN.length;
            return { char, index: i, total, startDelay, isBrand };
        });
    }, []);

    return (
        <Animated.View
            style={[
                styles.screen,
                { paddingTop: insets.top, paddingBottom: insets.bottom },
                screenStyle,
            ]}
        >
            {/* Centre container for logo + brand row + tagline */}
            <View style={styles.centreBox}>
                {/* Row 1: logo + brand name */}
                <View style={styles.brandRow}>
                    <Animated.View style={logoStyle}>
                        <Image
                            source={LOGO}
                            style={StyleSheet.absoluteFill}
                            resizeMode="contain"
                            onLoad={handleImageLoad}
                            fadeDuration={0}
                        />
                    </Animated.View>

                    {/* Brand chars, shifted right by LOGO_TEXT_GAP relative to logo */}
                    <View style={[styles.brandCharsWrap, { marginLeft: LOGO_TEXT_GAP - LOGO_TRANSLATE_X }]}>
                        {brandChars.map(({ char, index, total, startDelay, isBrand }) => (
                            <CharItem
                                key={index}
                                char={char}
                                index={index}
                                total={total}
                                startDelay={startDelay}
                                isBrand={isBrand}
                            />
                        ))}
                    </View>
                </View>

                {/* Row 2: tagline */}
                <Animated.Text style={[styles.tagline, taglineStyle]}>
                    {TAGLINE}
                </Animated.Text>
            </View>
        </Animated.View>
    );
}

// ─── Styles ───────────────────────────────────────────────────
const styles = StyleSheet.create({
    screen: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: BG_COLOR,
        alignItems: 'center',
        justifyContent: 'center',
    },
    centreBox: {
        alignItems: 'center',
    },
    brandRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    brandCharsWrap: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
    brandMain: {
        fontSize: 22,
        fontWeight: '700',
        color: BRAND_COLOR,
        fontFamily,
    },
    brandSuffix: {
        fontSize: 18,
        fontWeight: '400',
        color: BRAND_COLOR,
        fontFamily,
    },
    tagline: {
        marginTop: 20,
        fontSize: 13,
        color: TAGLINE_COLOR,
        textAlign: 'center',
        fontFamily,
    },
});
