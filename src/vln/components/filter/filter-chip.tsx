import React from 'react';
import { TouchableOpacity, Text, StyleSheet, GestureResponderEvent } from 'react-native';

type Props = {
    label: string;
    selected?: boolean;
    onPress?: (e: GestureResponderEvent) => void;
    testID?: string;
};

const styles = StyleSheet.create({
    chip: {
        borderRadius: 22,
        paddingHorizontal: 16,
        paddingVertical: 10,
        marginRight: 8,
        marginBottom: 10,
        height: 44,
    },
    chipDefault: {
        backgroundColor: '#F4F3F6',
        borderColor: 'transparent',
    },
    chipSelected: {
        backgroundColor: '#DEF0FE',
    },
    label: {
        fontSize: 14,
        lineHeight: 20,
    },
    labelDefault: {
        color: '#212325',
        fontWeight: '400',
    },
    labelSelected: {
        color: '#002999',
        fontWeight: '400',
    },
});

export const FilterChip = React.memo(function FilterChip({ label, selected = false, onPress, testID }: Props) {
    return (
        <TouchableOpacity
            testID={testID}
            activeOpacity={0.8}
            onPress={onPress}
            style={[styles.chip, selected ? styles.chipSelected : styles.chipDefault]}
        >
            <Text style={[styles.label, selected ? styles.labelSelected : styles.labelDefault]}>{label}</Text>
        </TouchableOpacity>
    );
}, (prev, next) => prev.label === next.label && prev.selected === next.selected);

export default FilterChip;
