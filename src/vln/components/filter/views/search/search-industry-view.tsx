import React, { useCallback, useDeferredValue, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import SearchInput from '@/components/ui/search-input';
import { useFilterOptions } from '@/hooks/use-filter-options';
import { FilterPickerList } from '@/components/filter/ui/filter-picker-list';

const ITEM_HEIGHT = 52;

interface Props {
    selectedValue: string | null;
    onSelect: (value: string | null) => void;
}

const SearchIndustryView: React.FC<Props> = ({ selectedValue, onSelect }) => {
    const [query, setQuery] = useState('');
    const deferredQuery = useDeferredValue(query);
    const { industries, isLoading } = useFilterOptions();

    // Lọc ngành nghề theo từ khóa tìm kiếm.
    const filteredIndustries = useMemo(() => {
        const term = deferredQuery.trim().toLowerCase();
        return term ? industries.filter((name) => name.toLowerCase().includes(term)) : industries;
    }, [deferredQuery, industries]);

    // Chọn lại item đang active để bỏ chọn nhanh.
    const handleSelect = useCallback(
        (name: string) => onSelect(selectedValue === name || name === 'Tất cả' ? null : name),
        [onSelect, selectedValue],
    );

    const isSelected = useCallback(
        (item: string) => (item === 'Tất cả' ? selectedValue === null : item === selectedValue),
        [selectedValue],
    );

    const keyExtractor = useCallback((item: string) => item, []);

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

            <FilterPickerList<string>
                data={filteredIndustries}
                isSelected={isSelected}
                getLabel={(item) => item}
                onSelect={handleSelect}
                keyExtractor={keyExtractor}
                itemHeight={ITEM_HEIGHT}
                isLoading={isLoading}
                emptyText="Không tìm thấy ngành nghề."
                contentContainerStyle={styles.listContent}
            />
        </View>
    );
};

export default React.memo(SearchIndustryView);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        gap: 16,
    },
    searchBar: {
        marginHorizontal: 16,
        marginBottom: 4,
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 8,
    },
    sectionTitle: {
        marginHorizontal: 16,
        paddingTop: 13,
        fontSize: 20,
        fontWeight: '700',
        color: '#212325',
    },
});
