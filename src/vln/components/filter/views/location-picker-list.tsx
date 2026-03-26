import { Icon } from '@/components/ui/icon';
import { useGetLocations } from '@/hooks/services/use-location-service';
import { Location } from '@/types/location-dto';
import React, { useCallback, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    ListRenderItemInfo,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { LocationItem } from '../hooks/use-search-filter-logic';

// ─── Types ────────────────────────────────────────────────────────────────────

export type LocationLevel = 'province' | 'district' | 'ward';

interface ListEntry extends LocationItem {
    isSelected: boolean;
}

// ─── Row item (memoized) ──────────────────────────────────────────────────────

interface RowProps {
    item: ListEntry;
    onPress: (item: ListEntry) => void;
}

const PickerRow: React.FC<RowProps> = React.memo(({ item, onPress }) => {
    const handlePress = useCallback(() => onPress(item), [item, onPress]);
    return (
        <TouchableOpacity style={styles.row} onPress={handlePress} activeOpacity={0.7}>
            <Text style={[styles.rowText, item.isSelected && styles.rowTextSelected]}>
                {item.name}
            </Text>
            {item.isSelected && (
                <Icon name="Check" size={18} color="#1992F5" strokeWidth={2.5} />
            )}
        </TouchableOpacity>
    );
});
PickerRow.displayName = 'PickerRow';

// ─── Main component ───────────────────────────────────────────────────────────

export interface LocationPickerListProps {
    level: LocationLevel;
    selectedProvince: LocationItem | null;
    selectedDistrict: LocationItem | null;
    currentValue: LocationItem | null;
    onSelect: (item: LocationItem | null) => void;
    placeholder?: string;
    /** Show a "Toàn quốc" option at the top (province level only). */
    showAllOption?: boolean;
}

const ITEM_HEIGHT = 48;

const getItemLayout = (_: ArrayLike<ListEntry> | null | undefined, index: number) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * index,
    index,
});

const LocationPickerList: React.FC<LocationPickerListProps> = ({
    level,
    selectedProvince,
    selectedDistrict,
    currentValue,
    onSelect,
    placeholder = 'Tìm kiếm...',
    showAllOption = false,
}) => {
    const [query, setQuery] = useState('');
    const { data: locationData, isLoading } = useGetLocations();

    // Build the filtered + searched list. React Query caches raw data for 24 h,
    // so this memo only re-runs when the selection or search query changes.
    const items = useMemo<ListEntry[]>(() => {
        if (!locationData) return [];

        const allLocations = Object.values(locationData) as Location[];
        let filtered: Location[];

        if (level === 'province') {
            filtered = allLocations.filter((loc) => !loc.parent || loc.parent === 0);
        } else if (level === 'district' && selectedProvince) {
            filtered = allLocations.filter((loc) => loc.parent === selectedProvince.id);
        } else if (level === 'ward' && selectedDistrict) {
            filtered = allLocations.filter((loc) => loc.parent === selectedDistrict.id);
        } else {
            filtered = [];
        }

        const entries: ListEntry[] = filtered.map((loc) => ({
            id: loc.id,
            name: loc.name,
            isSelected: currentValue?.id === loc.id,
        }));

        const searchTerm = query.trim().toLowerCase();
        return searchTerm
            ? entries.filter((e) => e.name.toLowerCase().includes(searchTerm))
            : entries;
    }, [locationData, level, selectedProvince, selectedDistrict, currentValue, query]);

    const allEntry = useMemo<ListEntry>(
        () => ({ id: 0, name: 'Toàn quốc', isSelected: currentValue === null }),
        [currentValue],
    );

    const handlePress = useCallback(
        (item: ListEntry) => {
            if (item.id === 0) {
                onSelect(null);
                return;
            }
            onSelect(currentValue?.id === item.id ? null : { id: item.id, name: item.name });
        },
        [currentValue, onSelect],
    );

    const handlePressAll = useCallback(() => onSelect(null), [onSelect]);

    const renderItem = useCallback(
        ({ item }: ListRenderItemInfo<ListEntry>) => (
            <PickerRow item={item} onPress={handlePress} />
        ),
        [handlePress],
    );

    const keyExtractor = useCallback((item: ListEntry) => String(item.id), []);

    const clearQuery = useCallback(() => setQuery(''), []);

    if (isLoading) {
        return (
            <View style={styles.loader}>
                <ActivityIndicator color="#1992F5" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Search bar */}
            <View style={styles.searchBar}>
                <Icon name="Search" size={16} color="#8E8E93" />
                <TextInput
                    style={styles.searchInput}
                    value={query}
                    onChangeText={setQuery}
                    placeholder={placeholder}
                    placeholderTextColor="#C7C7CC"
                    returnKeyType="search"
                    autoFocus
                />
                {query.length > 0 && (
                    <TouchableOpacity
                        onPress={clearQuery}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                        <Icon name="X" size={14} color="#8E8E93" />
                    </TouchableOpacity>
                )}
            </View>

            <FlatList
                data={items}
                renderItem={renderItem}
                keyExtractor={keyExtractor}
                getItemLayout={getItemLayout}
                contentContainerStyle={styles.listContent}
                keyboardShouldPersistTaps="handled"
                initialNumToRender={20}
                maxToRenderPerBatch={20}
                windowSize={5}
                ListHeaderComponent={
                    showAllOption ? (
                        <PickerRow item={allEntry} onPress={handlePressAll} />
                    ) : null
                }
                ListEmptyComponent={
                    <Text style={styles.empty}>Không tìm thấy kết quả</Text>
                }
            />
        </View>
    );
};

export default React.memo(LocationPickerList);

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loader: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 16,
        marginBottom: 8,
        paddingHorizontal: 14,
        paddingVertical: 10,
        backgroundColor: '#F4F3F6',
        borderRadius: 100,
        gap: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 15,
        color: '#1C1C1E',
        paddingVertical: 0,
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 8,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: ITEM_HEIGHT,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: '#E5E5EA',
    },
    rowText: {
        fontSize: 15,
        color: '#1C1C1E',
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
