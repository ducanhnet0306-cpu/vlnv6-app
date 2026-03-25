import { useFilterOptions } from '@/hooks/use-filter-options';
import { useFilterStore } from '@/store/use-filter-store';
import React, { useCallback, useDeferredValue, useMemo, useState } from 'react';
import {
    FlatList,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { Icon } from '@/components/ui/icon';

const ITEM_HEIGHT = 50;

const styles = StyleSheet.create({
    container: { flex: 1 },
    searchWrap: { paddingHorizontal: 16, paddingVertical: 10 },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        borderRadius: 20,
        paddingHorizontal: 12,
        gap: 8,
        height: 38,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: '#111827',
        height: 38,
        paddingVertical: 0,
        ...(Platform.OS === 'android' ? {
            textAlignVertical: 'center' as const,
            includeFontPadding: false,
        } : {}),
    },
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        height: ITEM_HEIGHT,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: '#D1D5DB',
    },
    itemText: { flex: 1, fontSize: 14, color: '#111827' },
    itemTextSel: { color: '#084ab9', fontWeight: '600' as const },
});

// ─── IndustryItem ─────────────────────────────────────────────
// Tự subscribe store → chỉ item thay đổi re-render, renderItem của parent ổn định.
interface ItemProps {
    item: string;
    onPress: (item: string) => void;
}

const IndustryItem = React.memo<ItemProps>(({ item, onPress }) => {
    const selected = useFilterStore((s) => s.selectedIndustry === item);
    const handlePress = useCallback(() => onPress(item), [onPress, item]);
    return (
        <TouchableOpacity
            style={styles.listItem}
            onPress={handlePress}
            activeOpacity={0.7}
        >
            <Text style={[styles.itemText, selected && styles.itemTextSel]}>{item}</Text>
            {selected && <Icon name="Check" size={18} color="#084ab9" />}
        </TouchableOpacity>
    );
});
IndustryItem.displayName = 'IndustryItem';

export const IndustryView: React.FC = () => {
    const setSelectedIndustry = useFilterStore((s) => s.setSelectedIndustry);
    const { industries } = useFilterOptions();

    const [search, setSearch] = useState('');
    const deferredSearch = useDeferredValue(search);

    const filtered = useMemo(() => {
        const q = deferredSearch.trim().toLowerCase();
        return q ? industries.filter((i) => i.toLowerCase().includes(q)) : industries;
    }, [industries, deferredSearch]);

    const handleSelect = useCallback((item: string) => setSelectedIndustry(item), [setSelectedIndustry]);

    const getItemLayout = useCallback((_: unknown, index: number) => ({
        length: ITEM_HEIGHT,
        offset: ITEM_HEIGHT * index,
        index,
    }), []);

    // renderItem ổn định → FlatList không re-render toàn list khi chọn.
    const renderItem = useCallback(({ item }: { item: string }) => (
        <IndustryItem item={item} onPress={handleSelect} />
    ), [handleSelect]);

    return (
        <View style={styles.container}>
            <View style={styles.searchWrap}>
                <View style={styles.searchBar}>
                    <Icon name="Search" size={16} color="#9CA3AF" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Tìm ngành nghề"
                        placeholderTextColor="#9CA3AF"
                        value={search}
                        onChangeText={setSearch}
                        autoCorrect={false}
                    />
                </View>
            </View>
            <FlatList
                data={filtered}
                keyExtractor={(item) => `ind-${item}`}
                keyboardShouldPersistTaps="handled"
                initialNumToRender={20}
                maxToRenderPerBatch={20}
                windowSize={5}
                getItemLayout={getItemLayout}
                renderItem={renderItem}
            />
        </View>
    );
};

IndustryView.displayName = 'IndustryView';
