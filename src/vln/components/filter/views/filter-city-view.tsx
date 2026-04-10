import SearchInput from '@/components/ui/search-input';
import { Icon } from '@/components/ui/icon';
import { useGetLocations } from '@/hooks/services/use-location-service';
import { useFilterStore } from '@/store/use-filter-store';
import { Location } from '@/types/location-dto';
import React, { useCallback, useDeferredValue, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    ListRenderItemInfo,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { KeyboardAwareFlatList } from 'react-native-keyboard-aware-scroll-view';

const ITEM_HEIGHT = 48;

const MODE_LABELS = {
    city: { placeholder: 'Tìm kiếm nhanh...' },
    district: { placeholder: 'Tìm kiếm nhanh...' },
} as const;

const styles = StyleSheet.create({
    container: { flex: 1, gap: 8 },
    loader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#212325',
        textAlign: 'center',
        paddingTop: 13,
        paddingBottom: 12,
        paddingHorizontal: 16,
        lineHeight: 28,
    },
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        gap: 8,
    },
    backBtn: {
        // width: 36,
        // height: 36,
        alignItems: 'flex-start',
        justifyContent: 'center',
    },
    searchInput: { flex: 1 },
    listContent: { paddingHorizontal: 16, paddingBottom: 8 },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: ITEM_HEIGHT,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: '#E5E5EA',
        paddingHorizontal: 8,
    },
    rowText: {
        flex: 1,
        fontSize: 14,
        color: '#1C1C1E',
        paddingVertical: 14,
        paddingRight: 12,
    },
    rowTextSelected: {
        color: '#084AB9',
        fontWeight: '400',
    },
    empty: {
        textAlign: 'center',
        marginTop: 32,
        fontSize: 14,
        color: '#8E8E93',
    },
});

interface RowProps {
    name: string;
    isSelected: boolean;
    onPress: (name: string) => void;
}

const LocationRow: React.FC<RowProps> = React.memo(({ name, isSelected, onPress }) => {
    const handlePress = useCallback(() => onPress(name), [name, onPress]);

    return (
        <TouchableOpacity style={styles.row} onPress={handlePress} activeOpacity={0.7}>
            <Text style={[styles.rowText, isSelected && styles.rowTextSelected]}>
                {name}
            </Text>
            {isSelected && (
                <Icon name="Check" size={24} color="#084AB9" strokeWidth={1.5} />
            )}
        </TouchableOpacity>
    );
});

LocationRow.displayName = 'LocationRow';

interface LocationPickerProps {
    mode: 'city' | 'district';
    onSelect: () => void;
    onBack: () => void;
}

const getItemLayout = (_: ArrayLike<string> | null | undefined, index: number) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * index,
    index,
});

const LocationPickerView: React.FC<LocationPickerProps> = ({ mode, onSelect, onBack }) => {
    const { placeholder } = MODE_LABELS[mode];
    const [query, setQuery] = useState('');
    const deferredQuery = useDeferredValue(query);
    const { data: locationData, isLoading } = useGetLocations();

    const location = useFilterStore((s) => s.location);
    const setLocationSelection = useFilterStore((s) => s.setLocationSelection);

    const selectedProvinceName = location?.province?.name ?? null;
    const selectedDistrictName = location?.district?.name ?? null;
    const provinceId = location?.province?.id ?? null;

    const selectedName = mode === 'city' ? selectedProvinceName : selectedDistrictName;

    // Tính toán provinces + index một lần duy nhất khi locationData thay đổi.
    const { provinceNames, provinceByName, districtsByParent } = useMemo(() => {
        if (!locationData) return { provinceNames: [] as string[], provinceByName: new Map<string, Location>(), districtsByParent: new Map<number, Location[]>() };
        const pByName = new Map<string, Location>();
        const dByParent = new Map<number, Location[]>();
        for (const loc of Object.values(locationData) as Location[]) {
            if (!loc.parent || loc.parent === 0) {
                pByName.set(loc.name, loc);
            } else {
                const arr = dByParent.get(loc.parent);
                if (arr) arr.push(loc);
                else dByParent.set(loc.parent, [loc]);
            }
        }
        return { provinceNames: Array.from(pByName.keys()), provinceByName: pByName, districtsByParent: dByParent };
    }, [locationData]);

    // Districts phụ thuộc vào provinceId đang chọn — chỉ re-compute khi province thay đổi.
    const { districtNames, districtByName } = useMemo(() => {
        if (provinceId === null) return { districtNames: [] as string[], districtByName: new Map<string, Location>() };
        const list = districtsByParent.get(provinceId) ?? [];
        const dByName = new Map<string, Location>(list.map(loc => [loc.name, loc]));
        return { districtNames: list.map(loc => loc.name), districtByName: dByName };
    }, [districtsByParent, provinceId]);

    const items = mode === 'city' ? provinceNames : districtNames;

    const filtered = useMemo(() => {
        const term = deferredQuery.trim().toLowerCase();
        return term ? items.filter((name) => name.toLowerCase().includes(term)) : items;
    }, [deferredQuery, items]);

    const handleCityPress = useCallback((name: string) => {
        const province = provinceByName.get(name);
        setLocationSelection({
            provinceName: name,
            provinceId: province?.id ?? null,
            districtName: null,
            districtId: null,
        });
        onSelect();
    }, [provinceByName, setLocationSelection, onSelect]);

    const handleDistrictPress = useCallback((name: string) => {
        const district = districtByName.get(name);
        const s = useFilterStore.getState();
        setLocationSelection({
            provinceName: s.location?.province?.name,
            provinceId: s.location?.province?.id,
            districtName: name,
            districtId: district?.id ?? null,
        });
        onSelect();
    }, [districtByName, setLocationSelection, onSelect]);

    const handleClearDistrict = useCallback((_name: string) => {
        const s = useFilterStore.getState();
        setLocationSelection({
            provinceName: s.location?.province?.name ?? null,
            provinceId: s.location?.province?.id ?? null,
            districtName: null,
            districtId: null,
        });
        onSelect();
    }, [setLocationSelection, onSelect]);

    const handlePress = mode === 'city' ? handleCityPress : handleDistrictPress;

    const listHeader = useMemo(() => {
        if (mode !== 'district') return undefined;
        return (
            <LocationRow
                name="Tất cả quận huyện"
                isSelected={selectedDistrictName === null}
                onPress={handleClearDistrict}
            />
        );
    }, [mode, selectedDistrictName, handleClearDistrict]);

    const renderItem = useCallback(
        ({ item }: ListRenderItemInfo<string>) => (
            <LocationRow
                name={item}
                isSelected={item === selectedName}
                onPress={handlePress}
            />
        ),
        [handlePress, selectedName],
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
            <View style={styles.searchRow}>
                <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
                    <Icon name="ChevronLeft" size={24} color="#1C1C1E" strokeWidth={2} />
                </TouchableOpacity>
                <SearchInput
                    variant="pill"
                    value={query}
                    onChange={setQuery}
                    placeholder={placeholder}
                    style={styles.searchInput}
                />
            </View>

            <KeyboardAwareFlatList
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
                enableOnAndroid={false}
                extraScrollHeight={16}
            />
        </View>
    );
};

export const CityView: React.FC<{ onSelectCity: () => void; onBack: () => void }> = (
    ({ onSelectCity, onBack }) => (
        <LocationPickerView mode="city" onSelect={onSelectCity} onBack={onBack} />
    )
);

export const DistrictView: React.FC<{ onSelectDistrict: () => void; onBack: () => void }> = (
    ({ onSelectDistrict, onBack }) => (
        <LocationPickerView mode="district" onSelect={onSelectDistrict} onBack={onBack} />
    )
);


