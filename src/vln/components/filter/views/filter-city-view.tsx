import SearchInput from '@/components/ui/search-input';
import { Icon } from '@/components/ui/icon';
import { useGetLocations } from '@/hooks/services/use-location-service';
import { useFilterStore } from '@/store/use-filter-store';
import { Location } from '@/types/location-dto';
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

const CityRow: React.FC<RowProps> = React.memo(({ name, isSelected, onPress }) => {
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

CityRow.displayName = 'CityRow';

interface Props {
    onSelectCity: () => void;
    onBack: () => void;
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loader: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#212325',
        textAlign: 'center',
        paddingTop: 13,
        paddingBottom: 12,
        paddingHorizontal: 16,
    },
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingBottom: 8,
        gap: 4,
    },
    backBtn: {
        width: 36,
        height: 36,
        alignItems: 'center',
        justifyContent: 'center',
    },
    searchInput: {
        flex: 1,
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

export const CityView: React.FC<Props> = ({ onSelectCity, onBack }) => {
    const [query, setQuery] = useState('');
    const deferredQuery = useDeferredValue(query);
    const { data: locationData, isLoading } = useGetLocations();

    const location = useFilterStore((s) => s.location);
    const setLocationSelection = useFilterStore((s) => s.setLocationSelection);

    const selectedProvinceName = location?.province?.name ?? null;

    const provinces = useMemo<string[]>(() => {
        if (!locationData) return [];
        return (Object.values(locationData) as Location[])
            .filter((loc) => !loc.parent || loc.parent === 0)
            .map((loc) => loc.name);
    }, [locationData]);

    const provinceByName = useMemo(() => {
        if (!locationData) return new Map<string, Location>();
        const provincesByName = (Object.values(locationData) as Location[])
            .filter((loc) => !loc.parent || loc.parent === 0);
        return new Map(provincesByName.map((loc) => [loc.name, loc]));
    }, [locationData]);

    const filtered = useMemo(() => {
        const term = deferredQuery.trim().toLowerCase();
        return term
            ? provinces.filter((name) => name.toLowerCase().includes(term))
            : provinces;
    }, [deferredQuery, provinces]);

    const handlePress = useCallback((name: string) => {
        const province = provinceByName.get(name);
        setLocationSelection({
            provinceName: name,
            provinceId: province?.id ?? null,
            districtName: null,
            districtId: null,
        });
        onSelectCity();
    }, [provinceByName, setLocationSelection, onSelectCity]);

    const handleClear = useCallback(() => {
        setLocationSelection({
            provinceName: null,
            provinceId: null,
            districtName: null,
            districtId: null,
        });
        onBack();
    }, [setLocationSelection, onBack]);

    const renderItem = useCallback(
        ({ item }: ListRenderItemInfo<string>) => (
            <CityRow
                name={item}
                isSelected={item === selectedProvinceName}
                onPress={handlePress}
            />
        ),
        [handlePress, selectedProvinceName],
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
            <Text style={styles.sectionTitle}>Chọn tỉnh thành</Text>

            <View style={styles.searchRow}>
                <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
                    <Icon name="ArrowLeft" size={22} color="#1C1C1E" strokeWidth={2} />
                </TouchableOpacity>
                <SearchInput
                    variant="pill"
                    value={query}
                    onChange={setQuery}
                    placeholder="Tìm tỉnh / thành phố..."
                    style={styles.searchInput}
                />
            </View>

            <FlatList
                data={filtered}
                renderItem={renderItem}
                keyExtractor={keyExtractor}
                getItemLayout={getItemLayout}
                contentContainerStyle={styles.listContent}
                keyboardShouldPersistTaps="handled"
                initialNumToRender={20}
                maxToRenderPerBatch={20}
                windowSize={5}
                removeClippedSubviews
                ListEmptyComponent={<Text style={styles.empty}>Không tìm thấy kết quả.</Text>}
            />
        </View>
    );
};

export default React.memo(CityView);


