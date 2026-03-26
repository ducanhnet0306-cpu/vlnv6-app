import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

interface Props {
    value: string | null;
    onPress: () => void;
}

const IndustrySummarySection: React.FC<Props> = ({ value, onPress }) => (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
        <Text style={styles.title}>Ngành nghề</Text>
        {value ? (
            <Text style={styles.valueText} numberOfLines={1}>{value}</Text>
        ) : (
            <Text style={styles.placeholder}>+ Thêm ngành nghề</Text>
        )}
    </TouchableOpacity>
);

export default React.memo(IndustrySummarySection);

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
        paddingHorizontal: 16,
    },
    title: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1C1C1E',
        flex: 1,
    },
    placeholder: {
        fontSize: 14,
        color: '#1992F5',
    },
    valueText: {
        fontSize: 14,
        color: '#1C1C1E',
        maxWidth: 180,
        textAlign: 'right',
    },
});
