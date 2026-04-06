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

const DistrictRow: React.FC<RowProps> = React.memo(({ name, isSelected, onPress }) => {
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

DistrictRow.displayName = 'DistrictRow';

interface Props {
    onSelectDistrict: () => void;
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

export const DistrictView: React.FC<Props> = ({ onSelectDistrict, onBack }) => {
    const [query, setQuery] = useState('');
    const deferredQuery = useDeferredValue(query);
    const { data: locationData, isLoading } = useGetLocations();

    const location = useFilterStore((s) => s.location);
    const setLocationSelection = useFilterStore((s) => s.setLocationSelection);

    const selectedDistrictName = location?.district?.name ?? null;
    const provinceId = location?.province?.id ?? null;

    const districts = useMemo<string[]>(() => {
        if (!locationData || provinceId === null) return [];
        return (Object.values(locationData) as Location[])
            .filter((loc) => loc.parent === provinceId)
            .map((loc) => loc.name);
    }, [locationData, provinceId]);

    const districtByName = useMemo(() => {
        if (!locationData || provinceId === null) return new Map<string, Location>();
        const districtsByName = (Object.values(locationData) as Location[])
            .filter((loc) => loc.parent === provinceId);
        return new Map(districtsByName.map((loc) => [loc.name, loc]));
    }, [locationData, provinceId]);

    const filtered = useMemo(() => {
        const term = deferredQuery.trim().toLowerCase();
        return term
            ? districts.filter((name) => name.toLowerCase().includes(term))
            : districts;
    }, [deferredQuery, districts]);

    const handlePress = useCallback((name: string) => {
        const district = districtByName.get(name) ?? null;
        const s = useFilterStore.getState();
        setLocationSelection({
            provinceName: s.location?.province?.name,
            provinceId: s.location?.province?.id,
            districtName: name,
            districtId: district?.id ?? null,
        });
        onSelectDistrict();
    }, [districtByName, setLocationSelection, onSelectDistrict]);

    const handleClear = useCallback(() => {
        const s = useFilterStore.getState();
        setLocationSelection({
            provinceName: s.location?.province?.name ?? null,
            provinceId: s.location?.province?.id ?? null,
            districtName: null,
            districtId: null,
        });
        onBack();
    }, [setLocationSelection, onBack]);

    const listHeader = useMemo(
        () => (
            <DistrictRow
                name="Tất cả quận huyện"
                isSelected={selectedDistrictName === null}
                onPress={(_name) => handleClear()}
            />
        ),
        [selectedDistrictName, handleClear],
    );

    const renderItem = useCallback(
        ({ item }: ListRenderItemInfo<string>) => (
            <DistrictRow
                name={item}
                isSelected={item === selectedDistrictName}
                onPress={handlePress}
            />
        ),
        [handlePress, selectedDistrictName],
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
            <Text style={styles.sectionTitle}>Chọn quận huyện</Text>

            <View style={styles.searchRow}>
                <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
                    <Icon name="ArrowLeft" size={22} color="#1C1C1E" strokeWidth={2} />
                </TouchableOpacity>
                <SearchInput
                    variant="pill"
                    value={query}
                    onChange={setQuery}
                    placeholder="Tìm quận / huyện..."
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
                ListHeaderComponent={listHeader}
                ListEmptyComponent={<Text style={styles.empty}>Không tìm thấy kết quả.</Text>}
            />
        </View>
    );
};

export default React.memo(DistrictView);