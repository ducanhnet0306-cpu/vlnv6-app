import React, { useCallback, useEffect, useRef } from 'react';
import {
    Animated,
    Pressable,
    StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text, View } from './themed';
import { Icon } from './icon';
import { useToastStore } from '@/store/toast-store';
import { ToastData, ToastVariant } from '@/types/toast';

/* Hàm helper – Dùng ở bất kỳ đâu, không cần hooks */
export const toast = {
    info: (message: string, duration?: number) =>
        useToastStore.getState().show(message, 'info', duration),
    success: (message: string, duration?: number) =>
        useToastStore.getState().show(message, 'success', duration),
    error: (message: string, duration?: number) =>
        useToastStore.getState().show(message, 'error', duration),
    warning: (message: string, duration?: number) =>
        useToastStore.getState().show(message, 'warning', duration),
};

/*Variants*/
const variantConfig: Record<
    ToastVariant,
    { bg: string; icon: string; iconColor: string; textColor: string }
> = {
    info: { bg: '#0037CD', icon: 'Info', iconColor: '#fff', textColor: '#fff' },
    success: { bg: '#16a34a', icon: 'Check', iconColor: '#fff', textColor: '#fff' },
    error: { bg: '#dc3545', icon: 'AlertCircle', iconColor: '#fff', textColor: '#fff' },
    warning: { bg: '#f59e0b', icon: 'AlertCircle', iconColor: '#fff', textColor: '#fff' },
};

/* Component hiển thị toast, dùng trong ToastProvider */
export function ToastItem({ data, onDismiss }: { data: ToastData; onDismiss: () => void }) {
    const translateY = useRef(new Animated.Value(80)).current;
    const opacity = useRef(new Animated.Value(0)).current;
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const config = variantConfig[data.variant];

    const animateOut = useCallback(() => {
        Animated.parallel([
            Animated.timing(translateY, { toValue: 80, duration: 250, useNativeDriver: true }),
            Animated.timing(opacity, { toValue: 0, duration: 250, useNativeDriver: true }),
        ]).start(() => onDismiss());
    }, [translateY, opacity, onDismiss]);

    useEffect(() => {
        Animated.parallel([
            Animated.spring(translateY, { toValue: 0, useNativeDriver: true, damping: 18, stiffness: 200 }),
            Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        ]).start();

        if (data.duration > 0) {
            timerRef.current = setTimeout(animateOut, data.duration);
        }

        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, [data.id]);

    return (
        <Animated.View style={[styles.toast, { backgroundColor: config.bg, transform: [{ translateY }], opacity }]}>
            <View style={styles.iconWrap}>
                <Icon name={config.icon as any} size={18} color={config.iconColor} />
            </View>
            <Text style={[styles.message, { color: config.textColor }]} numberOfLines={2}>
                {data.message}
            </Text>
            <Pressable onPress={animateOut} hitSlop={8} style={styles.closeBtn}>
                <Icon name="X" size={16} color={config.textColor} />
            </Pressable>
        </Animated.View>
    );
}

/* Provider sử dụng trong root layout */
export function ToastProvider() {
    const toastData = useToastStore((s) => s.toast);
    const hide = useToastStore((s) => s.hide);
    const insets = useSafeAreaInsets();

    if (!toastData) return null;

    return (
        <View style={[styles.container, { bottom: insets.bottom + 10 }]} pointerEvents="box-none">
            <ToastItem key={toastData.id} data={toastData} onDismiss={hide} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        left: 10,
        right: 10,
        zIndex: 9999,
        alignItems: 'center',
    },
    toast: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        minHeight: 48,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        gap: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
        elevation: 6,
    },
    iconWrap: {
        backgroundColor: 'transparent',
    },
    message: {
        flex: 1,
        fontSize: 14,
        lineHeight: 20,
    },
    closeBtn: {
        padding: 4,
        backgroundColor: 'transparent',
    },
});


// Cách 1: Import hàm toast (dùng ở bất kỳ đâu, không cần hook)
// import { toast } from '@/components/ui/toast';

// toast.info('Tính năng sắp ra mắt. Vui lòng thử lại sau.');
// toast.success('Thao tác thành công!');
// toast.error('Gửi tin nhắn thất bại. Vui lòng thử lại sau.');
// toast.warning('Cảnh báo!');

// Cách 2: Custom duration (ms)
// toast.info('Thông báo', 5000);

// Cách 3: Dùng hook trong component
// import { useToastStore } from '@/components/ui/toast';
// const show = useToastStore(s => s.show);
// show('Thông báo', 'info', 3000);