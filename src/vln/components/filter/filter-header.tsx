import { Icon } from '@/components/ui/icon';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ActiveView } from './hooks/use-filter-logic';

const VIEW_TITLES: Record<Exclude<ActiveView, 'main'>, string> = {
    industry: 'Ngành nghề',
    salary: 'Mức lương',
    jobType: 'Loại hình công việc',
    city: 'Chọn tỉnh thành',
    district: 'Chọn quận huyện',
};

interface Props {
    activeView: ActiveView;
    onBack: () => void;
}

const styles = StyleSheet.create({
    mainHeader: {
        paddingTop: 13,
        paddingBottom: 12,
        paddingHorizontal: 16,
        alignItems: 'center'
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
        paddingVertical: 12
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

// Memoized: chỉ re-render khi activeView thay đổi.
export const FilterHeader: React.FC<Props> = React.memo(({ activeView, onBack }) => {
    if (activeView === 'main') {
        return (
            <View style={styles.mainHeader}>
                <Text style={styles.mainTitle}>Bộ lọc nâng cao</Text>
            </View>
        );
    }

    if (activeView === 'city' || activeView === 'district') {
        return (
        <View style={styles.subHeader}>
            <Text style={styles.subTitle}>{VIEW_TITLES[activeView]}</Text>
            <View style={styles.spacer} />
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

FilterHeader.displayName = 'FilterHeader';


