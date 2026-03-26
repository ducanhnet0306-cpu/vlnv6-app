import { Icon } from '@/components/ui/icon';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type PickerView = 'province' | 'district' | 'ward';

const VIEW_TITLES: Record<PickerView, string> = {
    province: 'Tỉnh / Thành',
    district: 'Quận / Huyện',
    ward: 'Phường / Xã',
};

interface Props {
    activeView: PickerView | 'main';
    onBack: () => void;
}

// Mirrors FilterHeader but maps SearchActiveView titles.
// Kept as a separate component to avoid coupling SearchActiveView into FilterHeader.
export const SearchFilterHeader: React.FC<Props> = React.memo(({ activeView, onBack }) => {
    if (activeView === 'main') {
        return (
            <View style={styles.mainHeader}>
                <Text style={styles.mainTitle}>Tìm kiếm</Text>
            </View>
        );
    }

    return (
        <View style={styles.subHeader}>
            <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.7}>
                <Icon name="ChevronLeft" size={24} color="#454749" />
            </TouchableOpacity>
            <Text style={styles.subTitle}>{VIEW_TITLES[activeView]}</Text>
            <View style={styles.spacer} />
        </View>
    );
});

SearchFilterHeader.displayName = 'SearchFilterHeader';

const styles = StyleSheet.create({
    mainHeader: {
        paddingTop: 13,
        paddingBottom: 12,
        paddingHorizontal: 16,
        alignItems: 'center',
    },
    mainTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#212325',
    },
    subHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 12,
    },
    backBtn: {
        width: 36,
        height: 36,
        alignItems: 'center',
        justifyContent: 'center',
    },
    subTitle: {
        flex: 1,
        textAlign: 'center',
        fontSize: 20,
        fontWeight: '700',
        color: '#212325',
    },
    spacer: { width: 36 },
});
