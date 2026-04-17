import { Icon } from '@/components/ui/icon';
import React from 'react';
import { GestureResponderEvent, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type Props = {
    label: string;
    value?: string | null;
    onPress: () => void;
    onClear?: () => void;
};

const styles = StyleSheet.create({
    container: {
        position: 'relative',
    },
    floatingLabel: {
        position: 'absolute',
        top: -8,
        left: 12,
        backgroundColor: '#fff',
        paddingHorizontal: 4,
        fontSize: 12,
        color: '#BFBFBF',
        zIndex: 1,
    },
    input: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: '#BFBFBF',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        height: 48,
        minHeight: 42,
        backgroundColor: '#fff',
    },
    placeholder: {
        flex: 1,
        fontSize: 16,
        color: '#111827',
        fontWeight: '400',
        paddingRight: 8,
        lineHeight: 24,
    },
    value: {
        flex: 1,
        fontSize: 16,
        color: '#262626',
        fontWeight: '400',
        paddingRight: 8,
        lineHeight: 24,
    },
});

export const SelectField: React.FC<Props> = ({ label, value, onPress, onClear }) => {
    const hasValue = !!value;
    return (
        <View style={[styles.container, hasValue && { marginTop: 8 }]}>
            {hasValue && (
                <Text style={styles.floatingLabel} numberOfLines={1}>
                    {label}
                </Text>
            )}
            <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={styles.input}>
                <Text style={hasValue ? styles.value : styles.placeholder} numberOfLines={1}>
                    {hasValue ? value : label}
                </Text>
                {hasValue && onClear ? (
                    <Pressable
                        onPress={(e: GestureResponderEvent) => { e.stopPropagation(); onClear(); }}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Icon name="X" size={24} color="#262626" strokeWidth={2} />
                    </Pressable>
                ) : (
                    <Icon name="ChevronRight" size={24} color="#262626" strokeWidth={2} />
                )}
            </TouchableOpacity>
        </View>
    );
};

export default SelectField;
