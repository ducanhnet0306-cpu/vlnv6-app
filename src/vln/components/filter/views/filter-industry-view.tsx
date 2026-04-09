import SearchInput from '@/components/ui/search-input';
import { useFilterOptions } from '@/hooks/use-filter-options';
import { useFilterStore } from '@/store/use-filter-store';
import { LinkItem } from '@/types/job-filter-dto';
import React, { useCallback, useDeferredValue, useMemo, useState } from 'react';
import {
    StyleSheet,
    View,
} from 'react-native';
import { KeyboardAwareFlatList } from 'react-native-keyboard-aware-scroll-view';
import IndustryItem from './IndustryItem';

const ITEM_HEIGHT = 46;

const styles = StyleSheet.create({
    container: { flex: 1, paddingHorizontal: 16, paddingBottom: 8, backgroundColor: '#FFFFFF', gap: 16 },
    searchBar: {
        height: 48,
    },
    listContent: {
        paddingHorizontal: 8,
        gap: 8,
    },
});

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
                variant="bar"
                value={search}
                onChange={setSearch}
                placeholder="Tìm kiếm ngành nghề nhanh..."
                style={styles.searchBar}
            />

            <KeyboardAwareFlatList
                data={filtered}
                keyExtractor={(item) => `ind-${item.id}`}
                keyboardShouldPersistTaps="handled"
                initialNumToRender={20}
                maxToRenderPerBatch={20}
                windowSize={5}
                getItemLayout={getItemLayout}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                enableOnAndroid={false}
                extraScrollHeight={16}
            />
        </View>
    );
};

IndustryView.displayName = 'IndustryView';
