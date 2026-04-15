import SearchInput from '@/components/ui/search-input';
import { Icon } from '@/components/ui/icon';
import { useFilterOptions } from '@/hooks/use-filter-options';
import React, { useCallback, useDeferredValue, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    ListRenderItemInfo,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const ITEM_HEIGHT = 52;

interface Props {
    selectedValue: string | null;
    onSelect: (value: string | null) => void;
}

interface RowProps {
    name: string;
    isSelected: boolean;
    onPress: (name: string) => void;
}

const getItemLayout = (_: ArrayLike<string> | null | undefined, index: number) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * index,
    index,
});

const IndustryRow: React.FC<RowProps> = React.memo(({ name, isSelected, onPress }) => {
    const handlePress = useCallback(() => onPress(name), [name, onPress]);

    return (
        <TouchableOpacity style={styles.row} onPress={handlePress} activeOpacity={0.7}>
            <Text style={[styles.rowText, isSelected && styles.rowTextSelected]}>
                {name}
            </Text>
            {isSelected && (
                <Icon name="Check" size={18} color="#1992F5" strokeWidth={2.5} />
            )}
        </TouchableOpacity>
    );
});

IndustryRow.displayName = 'SearchIndustryRow';

const SearchIndustryView: React.FC<Props> = ({ selectedValue, onSelect }) => {
    const [query, setQuery] = useState('');
    const deferredQuery = useDeferredValue(query);
    const { industries, isLoading } = useFilterOptions();

    const filteredIndustries = useMemo(() => {
        const term = deferredQuery.trim().toLowerCase();
        return term
            ? industries.filter((name) => name.toLowerCase().includes(term))
            : industries;
    }, [deferredQuery, industries]);

    // Chọn lại item đang active để bỏ chọn nhanh.
    const handlePress = useCallback((name: string) => {
        onSelect(selectedValue === name || name === 'Tất cả' ? null : name);
    }, [onSelect, selectedValue]);

    const renderItem = useCallback(
        ({ item }: ListRenderItemInfo<string>) => (
            <IndustryRow
                name={item}
                isSelected={item === 'Tất cả' ? selectedValue === null : item === selectedValue}
                onPress={handlePress}
            />
        ),
        [handlePress, selectedValue],
    );

    const keyExtractor = useCallback((item: string) => item, []);

    if (isLoading) {
        return (
            <View style={styles.loader}>
                <ActivityIndicator color="#1992F5" />
            </View>
        );
    }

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

            <FlatList
                data={filteredIndustries}
                renderItem={renderItem}
                keyExtractor={keyExtractor}
                getItemLayout={getItemLayout}
                contentContainerStyle={styles.listContent}
                keyboardShouldPersistTaps="handled"
                initialNumToRender={20}
                maxToRenderPerBatch={20}
                windowSize={5}
                removeClippedSubviews
                ListEmptyComponent={<Text style={styles.empty}>Không tìm thấy ngành nghề.</Text>}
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
    loader: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    searchBar: {
        marginHorizontal: 16,
        marginBottom: 4,
    },
    sectionTitle: {
        marginHorizontal: 16,
        paddingTop: 13,
        fontSize: 20,
        fontWeight: '700',
        color: '#212325',
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 8,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: ITEM_HEIGHT,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: '#E5E5EA',
    },
    rowText: {
        flex: 1,
        fontSize: 15,
        color: '#1C1C1E',
        paddingVertical: 14,
        paddingRight: 12,
    },
    rowTextSelected: {
        color: '#1992F5',
        fontWeight: '500',
    },
    empty: {
        textAlign: 'center',
        marginTop: 32,
        fontSize: 14,
        color: '#8E8E93',
    },
});
