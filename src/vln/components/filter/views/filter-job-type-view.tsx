import { useFilterOptions } from '@/hooks/use-filter-options';
import { useFilterStore } from '@/store/use-filter-store';
import React, { useCallback } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const ITEM_HEIGHT = 24;

const styles = StyleSheet.create({
    contentContainer: { paddingVertical: 8, paddingHorizontal: 16, gap: 16 },
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    listItemSel: { backgroundColor: '#F5F7FA' },
    radio: {
        width: ITEM_HEIGHT,
        height: ITEM_HEIGHT,
        borderRadius: ITEM_HEIGHT / 2,
        borderWidth: 1,
        borderColor: '#D1D5DB',
        alignItems: 'center',
        justifyContent: 'center'
    },
    radioSel: { borderColor: '#084ab9' },
    radioInner: { width: ITEM_HEIGHT / 1.5, height: ITEM_HEIGHT / 1.5, borderRadius: ITEM_HEIGHT / 3, backgroundColor: '#084ab9' },
    itemText: { flex: 1, fontSize: 14, color: '#000000' },
});

// Tự subscribe store → chỉ item được chọn re-render, renderItem của parent ổn định.
interface ItemProps {
    item: { id: number; name: string };
    onPress: (item: { id: number; name: string }) => void;
}

const JobTypeItem = React.memo<ItemProps>(({ item, onPress }) => {
    const selected = useFilterStore((s) => s.selectedJobType === item.name);
    const handlePress = useCallback(() => onPress(item), [onPress, item]);
    return (
        <TouchableOpacity
            style={[styles.listItem, selected && styles.listItemSel]}
            onPress={handlePress}
            activeOpacity={0.7}
        >
            <View style={[styles.radio, selected && styles.radioSel]}>
                {selected && <View style={styles.radioInner} />}
            </View>
            <Text style={styles.itemText}>{item.name}</Text>
        </TouchableOpacity>
    );
});
JobTypeItem.displayName = 'JobTypeItem';

interface JobTypeViewProps {
    onSelect?: () => void;
}

export const JobTypeView: React.FC<JobTypeViewProps> = ({ onSelect }) => {
    const setSelectedJobType = useFilterStore((s) => s.setSelectedJobType);
    const { jobTypes } = useFilterOptions();

    const handleSelect = useCallback((item: { id: number; name: string }) => {
        const current = useFilterStore.getState().selectedJobType;
        setSelectedJobType(current === item.name ? null : item.name);
        onSelect?.();
    }, [setSelectedJobType, onSelect]);

    const getItemLayout = useCallback((_: unknown, index: number) => ({
        length: ITEM_HEIGHT,
        offset: ITEM_HEIGHT * index,
        index,
    }), []);

    const renderItem = useCallback(({ item }: { item: { id: number; name: string } }) => (
        <JobTypeItem item={item} onPress={handleSelect} />
    ), [handleSelect]);

    return (
        <FlatList
            data={jobTypes}
            keyExtractor={(item) => String(item.id ?? item.name)}
            keyboardShouldPersistTaps="handled"
            initialNumToRender={20}
            maxToRenderPerBatch={20}
            windowSize={5}
            getItemLayout={getItemLayout}
            contentContainerStyle={styles.contentContainer}
            renderItem={renderItem}
        />
    );
};

JobTypeView.displayName = 'JobTypeView';
