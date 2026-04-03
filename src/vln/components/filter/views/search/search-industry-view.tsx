import React, { useCallback, useDeferredValue, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import SearchInput from '@/components/ui/search-input';
import { useFilterOptions } from '@/hooks/use-filter-options';
import { FilterPickerList } from '@/components/filter/ui/filter-picker-list';
import { LinkItem } from '@/types/job-filter-dto';
import IndustryItem from '../IndustryItem';

const ITEM_HEIGHT = 52;

interface Props {
    selectedValue: string | null;
    onSelect: (value: string | null) => void;
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        gap: 16,
        marginHorizontal: 16,

    },
    searchBar: {
        marginBottom: 4,
    },
    listContent: {
        paddingBottom: 8,
        paddingHorizontal: 8,
    },
    sectionTitle: {
        paddingTop: 13,
        fontSize: 20,
        fontWeight: '700',
        color: '#212325',
    },
});

const SearchIndustryView: React.FC<Props> = ({ selectedValue, onSelect }) => {
    const [query, setQuery] = useState('');
    const deferredQuery = useDeferredValue(query);
    const { industries, isLoading } = useFilterOptions();

    // Lọc ngành nghề theo từ khóa tìm kiếm (theo `name`).
    type Industry = Pick<LinkItem, 'id' | 'name' | 'total'>;

    const filteredIndustries = useMemo<Industry[]>(() => {
        const list: Industry[] = industries || [];
        const term = deferredQuery.trim().toLowerCase();
        if (!term) return list;
        return list.filter((i) => i.name.toLowerCase().includes(term));
    }, [deferredQuery, industries]);

    // Chọn lại item đang active để bỏ chọn nhanh. Receives the full item from FilterPickerList.
    const handleSelect = useCallback((item: Industry) => {
        const name = item.name;
        onSelect(selectedValue === name || name === 'Tất cả' ? null : name);
    }, [onSelect, selectedValue]);

    const isSelected = useCallback((item: Industry) => (item.name === 'Tất cả' ? selectedValue === null : item.name === selectedValue), [selectedValue]);

    const keyExtractor = useCallback((item: Industry) => String(item.id), []);

    return (
        <View style={styles.container}>
            <Text style={styles.sectionTitle}>Ngành nghề</Text>

            <SearchInput
                variant="pill"
                value={query}
                onChange={setQuery}
                placeholder="Tìm ngành nghề..."
                style={styles.searchBar}
            />

            <FilterPickerList<Industry>
                data={filteredIndustries}
                isSelected={isSelected}
                getLabel={(item) => item.name}
                onSelect={handleSelect}
                keyExtractor={keyExtractor}
                itemHeight={ITEM_HEIGHT}
                isLoading={isLoading}
                emptyText="Không tìm thấy ngành nghề."
                contentContainerStyle={styles.listContent}
                renderRow={({ item, isSelected, onPress }) => (
                    <IndustryItem
                        id={item.id}
                        label={item.name}
                        iconId={item.id}
                        count={item.total}
                        isSelected={isSelected}
                        onPress={onPress}
                    />
                )}
            />
        </View>
    );
};

export default React.memo(SearchIndustryView);


