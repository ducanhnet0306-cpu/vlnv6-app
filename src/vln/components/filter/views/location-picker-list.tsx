import { Icon } from '@/components/ui/icon';
import { useGetLocations } from '@/hooks/services/use-location-service';
import { Location } from '@/types/location-dto';
import React, { useCallback, useDeferredValue, useMemo } from 'react';
import {
    ActivityIndicator,
    FlatList,
    ListRenderItemInfo,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { LocationItem } from '../hooks/use-search-filter-logic';

const ALL_PROVINCES_LABEL = 'Toàn quốc';
const ALL_DISTRICTS_LABEL = 'Toàn bộ huyện';
const ITEM_HEIGHT = 48;

export type LocationLevel = 'province' | 'district' | 'ward';

interface ListEntry extends LocationItem {
    isSelected: boolean;
}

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

export interface LocationPickerListProps {
    level: LocationLevel;
    selectedProvince: LocationItem | null;
    selectedDistrict: LocationItem | null;
    currentValue: LocationItem | null;
    onSelect: (item: LocationItem | null) => void;
    query: string;
    showAllOption?: boolean;
}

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
    query,
    showAllOption = false,
}) => {
    const { data: locationData, isLoading } = useGetLocations();
    const deferredQuery = useDeferredValue(query);

    const baseItems = useMemo<ListEntry[]>(() => {
        if (!locationData) return [];

        const allLocations = Object.values(locationData) as Location[];
        let filtered: Location[];

        if (level === 'province') {
            filtered = allLocations.filter(
                (loc) => (!loc.parent || loc.parent === 0) && loc.name !== ALL_PROVINCES_LABEL,
            );
        } else if (level === 'district' && selectedProvince) {
            filtered = allLocations.filter((loc) => loc.parent === selectedProvince.id);
        } else if (level === 'ward' && selectedDistrict) {
            filtered = allLocations.filter((loc) => loc.parent === selectedDistrict.id);
        } else {
            filtered = [];
        }

        return filtered.map((loc) => ({
            id: loc.id,
            name: loc.name,
            isSelected: currentValue?.id === loc.id,
        }));
    }, [currentValue, level, locationData, selectedDistrict, selectedProvince]);

    const items = useMemo(() => {
        const searchTerm = deferredQuery.trim().toLowerCase();
        return searchTerm
            ? baseItems.filter((item) => item.name.toLowerCase().includes(searchTerm))
            : baseItems;
    }, [baseItems, deferredQuery]);

    const allEntry = useMemo<ListEntry>(
        () => ({
            id: 0,
            name: level === 'district' ? ALL_DISTRICTS_LABEL : ALL_PROVINCES_LABEL,
            isSelected: currentValue === null,
        }),
        [currentValue, level],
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
        ({ item }: ListRenderItemInfo<ListEntry>) => <PickerRow item={item} onPress={handlePress} />,
        [handlePress],
    );
    const keyExtractor = useCallback((item: ListEntry) => String(item.id), []);

    if (isLoading) {
        return (
            <View style={styles.loader}>
                <ActivityIndicator color="#1992F5" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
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
                removeClippedSubviews
                ListHeaderComponent={
                    (showAllOption || level === 'district') ? (
                        <PickerRow item={allEntry} onPress={handlePressAll} />
                    ) : null
                }
                ListEmptyComponent={<Text style={styles.empty}>Không tìm thấy kết quả.</Text>}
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
    listContent: {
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
