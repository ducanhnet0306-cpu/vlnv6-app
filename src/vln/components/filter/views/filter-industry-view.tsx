import SearchInput from '@/components/ui/search-input';
import { useFilterOptions } from '@/hooks/use-filter-options';
import { useFilterStore } from '@/store/use-filter-store';
import { LinkItem } from '@/types/job-filter-dto';
import React, { useCallback, useDeferredValue, useMemo, useState } from 'react';
import {
    FlatList,
    Platform,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import IndustryItem from './IndustryItem';

const ITEM_HEIGHT = 46;

const styles = StyleSheet.create({
    container: { flex: 1, paddingHorizontal: 16, paddingBottom: 24, backgroundColor: '#FFFFFF', gap: 16 },
    searchWrap: {},
    searchBar: {
        height: 48,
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
    listContent: {
        paddingHorizontal: 8,
    },
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingHorizontal: 16,
        paddingVertical: 8,
        height: ITEM_HEIGHT
    },
    itemText: { flex: 1, fontSize: 14, color: '#111827', marginLeft: 4 },
    itemTextSel: { color: '#084ab9', fontWeight: '600' as const },
    leftCol: { flex: 1, flexDirection: 'row', alignItems: 'center' },
    rightCol: { width: 48, alignItems: 'flex-end', justifyContent: 'flex-start' },
    countText: { fontSize: 14, color: '#FFFFFF' },
});

// IndustryItem is implemented in a separate file `IndustryItem.tsx`.

interface IndustryViewProps {
    onSelect?: () => void;
}

export const IndustryView: React.FC<IndustryViewProps> = ({ onSelect }) => {
    const setSelectedIndustry = useFilterStore((s) => s.setSelectedIndustry);
    const { industries } = useFilterOptions();

    const [search, setSearch] = useState('');
    const deferredSearch = useDeferredValue(search);

    type Industry = Pick<LinkItem, 'id' | 'name' | 'total'>;

    const filtered = useMemo<Industry[]>(() => {
        const list: Industry[] = industries || [];
        const q = deferredSearch.trim().toLowerCase();
        return q ? list.filter((i) => i.name.toLowerCase().includes(q)) : list;
    }, [industries, deferredSearch]);

    const selectedIndustry = useFilterStore((s) => s.selectedIndustry);

    const handleSelect = useCallback((item: Industry) => {
        setSelectedIndustry(item.name);
        onSelect?.();
    }, [setSelectedIndustry, onSelect]);

    const getItemLayout = useCallback((_: unknown, index: number) => ({
        length: ITEM_HEIGHT,
        offset: ITEM_HEIGHT * index,
        index,
    }), []);

    // renderItem ổn định → FlatList không re-render toàn list khi chọn.
    const renderItem = useCallback(({ item }: { item: Industry }) => (
        <IndustryItem
            id={item.id}
            label={item.name}
            iconId={item.id}
            count={item.total}
            isSelected={selectedIndustry === item.name}
            onPress={() => handleSelect(item)}
        />
    ), [handleSelect, selectedIndustry]);
    return (
        <View style={styles.container}>
            <SearchInput
                variant="pill"
                value={search}
                onChange={setSearch}
                placeholder="Tìm kiếm ngành nghề nhanh..."
                style={styles.searchBar}
            />

            <FlatList
                data={filtered}
                keyExtractor={(item) => `ind-${item.id}`}
                keyboardShouldPersistTaps="handled"
                initialNumToRender={20}
                maxToRenderPerBatch={20}
                windowSize={5}
                getItemLayout={getItemLayout}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
            />
        </View>
    );
};

IndustryView.displayName = 'IndustryView';
