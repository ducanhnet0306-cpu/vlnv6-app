import React, { useCallback, useDeferredValue, useMemo } from 'react';

import { useGetLocations } from '@/hooks/services/use-location-service';
import { Location } from '@/types/location-dto';
import { FilterPickerList, FilterRow } from '@/components/filter/ui/filter-picker-list';
import { LocationItem } from '../../hooks/use-search-filter-logic';

const ALL_PROVINCES_LABEL = 'Toàn quốc';
const ALL_DISTRICTS_LABEL = 'Toàn bộ huyện';
const ITEM_HEIGHT = 48;

export type LocationLevel = 'province' | 'district';

/** Item nội bộ: LocationItem + trạng thái chọn được tính sẵn. */
interface ListEntry extends LocationItem {
    isSelected: boolean;
}

export interface LocationPickerListProps {
    level: LocationLevel;
    selectedProvince: LocationItem | null;
    currentValue: LocationItem | null;
    onSelect: (item: LocationItem | null) => void;
    query: string;
    showAllOption?: boolean;
}

const LocationPickerList: React.FC<LocationPickerListProps> = ({
    level,
    selectedProvince,
    currentValue,
    onSelect,
    query,
    showAllOption = false,
}) => {
    const { data: locationData, isLoading } = useGetLocations();
    const deferredQuery = useDeferredValue(query);

    // Lọc danh sách gốc theo cấp độ (province / district).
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
        } else {
            filtered = [];
        }

        return filtered.map((loc) => ({
            id: loc.id,
            name: loc.name,
            isSelected: currentValue?.id === loc.id,
        }));
    }, [currentValue, level, locationData, selectedProvince]);

    // Lọc thêm theo từ khóa tìm kiếm (deferredQuery để tránh block UI).
    const items = useMemo(() => {
        const term = deferredQuery.trim().toLowerCase();
        return term ? baseItems.filter((item) => item.name.toLowerCase().includes(term)) : baseItems;
    }, [baseItems, deferredQuery]);

    // Item đại diện cho "Toàn quốc" / "Toàn bộ huyện" — luôn ở đầu danh sách.
    const allEntry = useMemo<ListEntry>(
        () => ({
            id: 0,
            name: level === 'district' ? ALL_DISTRICTS_LABEL : ALL_PROVINCES_LABEL,
            isSelected: currentValue === null,
        }),
        [currentValue, level],
    );

    // Xử lý chọn item: toggle nếu chọn lại item đang active.
    const handleSelect = useCallback(
        (item: ListEntry) => {
            if (item.id === 0) { onSelect(null); return; }
            onSelect(currentValue?.id === item.id ? null : { id: item.id, name: item.name });
        },
        [currentValue, onSelect],
    );

    const handlePressAll = useCallback(() => onSelect(null), [onSelect]);

    const keyExtractor = useCallback((item: ListEntry) => String(item.id), []);

    const listHeader = useMemo(
        () => (showAllOption || level === 'district')
            ? <FilterRow label={allEntry.name} isSelected={allEntry.isSelected} onPress={handlePressAll} height={ITEM_HEIGHT} />
            : null,
        [allEntry, showAllOption, level, handlePressAll],
    );

    return (
        <FilterPickerList<ListEntry>
            data={items}
            isSelected={(item) => item.isSelected}
            getLabel={(item) => item.name}
            onSelect={handleSelect}
            keyExtractor={keyExtractor}
            itemHeight={ITEM_HEIGHT}
            isLoading={isLoading}
            ListHeaderComponent={listHeader}
            emptyText="Không tìm thấy kết quả."
        />
    );
};

export default React.memo(LocationPickerList);
