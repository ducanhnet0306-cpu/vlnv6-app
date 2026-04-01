import React, { useCallback } from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { Icon } from '@/components/ui/icon';
import { SvgIcon } from '@/components/ui/svg-icon';

interface Props {
    id: number;
    label: string;
    iconId?: number;
    count?: number;
    isSelected: boolean;
    onPress: () => void;
    showBorder?: boolean;
}

const RIGHT_AREA_WIDTH = 52;

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderColor: '#F5F5F5',
        backgroundColor: 'transparent',
    },
    left: { flexDirection: 'row', alignItems: 'center', flex: 1, minWidth: 0 },
    iconWrap: { marginRight: 8 },
    label: { fontSize: 14, color: '#212325', flexShrink: 1, minWidth: 0, fontWeight: '400' },
    labelSelected: { color: '#0030B2', fontWeight: '400' as const },
    right: { width: RIGHT_AREA_WIDTH, minWidth: RIGHT_AREA_WIDTH, alignItems: 'flex-end', justifyContent: 'center' },
    count: { fontSize: 13, color: '#999' },
});

const IndustryItem: React.FC<Props> = ({ id, label, iconId, count, isSelected, onPress, showBorder = true }) => {
    const handlePress = useCallback(() => onPress(), [onPress]);

    return (
        <TouchableOpacity
            activeOpacity={0.75}
            onPress={handlePress}
            style={[styles.container, !showBorder && { borderBottomWidth: 0 }]}
        >
            <View style={styles.left}>
                <View style={styles.iconWrap}>
                    <SvgIcon id={iconId ?? id} size={28} />
                </View>
                <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.label, isSelected && styles.labelSelected]}>
                    {label}
                </Text>
            </View>
            <View style={styles.right}>
                {isSelected ? <Icon name="Check" size={18} color="#084ab9" /> : <Text style={styles.count}>{count ?? 0}</Text>}
            </View>
        </TouchableOpacity>
    );
};

export default React.memo(IndustryItem);
