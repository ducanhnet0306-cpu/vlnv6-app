import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Icon } from '@/components/ui/icon';

type Props = {
    onReset?: () => void;
    onApply?: () => void;
    applyLabel?: string;
    resetLabel?: string;
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingHorizontal: 16,
        paddingBottom: 10,
    },
    reset: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    resetText: {
        color: '#27272A',
        fontSize: 15,
        fontWeight: '700',
    },
    apply: {
        flex: 1,
        height: 44,
        borderRadius: 24,
        backgroundColor: '#1992F5',
        alignItems: 'center',
        justifyContent: 'center',
    },
    applyText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 15,
    },
});

export const FooterActions: React.FC<Props> = ({ onReset, onApply, applyLabel = 'Tìm kiếm ngay', resetLabel = 'Xóa tất cả' }) => {
    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={styles.reset}
                onPress={onReset}
                activeOpacity={0.8}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
                <Icon name="Trash2" size={16} color="#27272A" strokeWidth={2} />
                <Text style={styles.resetText}>{resetLabel}</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.apply}
                onPress={onApply}
                activeOpacity={0.9}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
                <Text style={styles.applyText}>{applyLabel}</Text>
            </TouchableOpacity>
        </View>
    );
};

export default FooterActions;
