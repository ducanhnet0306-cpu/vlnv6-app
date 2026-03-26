import SelectField from '@/components/filter/select-field';
import { Icon } from '@/components/ui/icon';
import React, { useCallback } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LocationItem, LocationLevel } from '../hooks/use-search-filter-logic';
import LocationPickerList from './location-picker-list';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Props {
    province: LocationItem | null;
    district: LocationItem | null;
    ward: LocationItem | null;
    /** Which level is actively being picked (null = default field view). */
    activeLevel: LocationLevel;
    setActiveLevel: (level: LocationLevel) => void;
    onSelectProvince: (item: LocationItem | null) => void;
    onSelectDistrict: (item: LocationItem | null) => void;
    onSelectWard: (item: LocationItem | null) => void;
}

const LEVEL_TITLES: Record<NonNullable<LocationLevel>, string> = {
    province: 'Tỉnh / Thành',
    district: 'Quận / Huyện',
    ward: 'Phường / Xã',
};

// ─── Component ────────────────────────────────────────────────────────────────

const LocationSection: React.FC<Props> = ({
    province,
    district,
    ward,
    activeLevel,
    setActiveLevel,
    onSelectProvince,
    onSelectDistrict,
    onSelectWard,
}) => {
    const closeLevel = useCallback(() => setActiveLevel(null), [setActiveLevel]);
    const openProvince = useCallback(() => setActiveLevel('province'), [setActiveLevel]);
    const openDistrict = useCallback(() => setActiveLevel('district'), [setActiveLevel]);
    const openWard = useCallback(() => setActiveLevel('ward'), [setActiveLevel]);

    // ── Picker mode: header + list ────────────────────────────────────────────
    if (activeLevel !== null) {
        const currentValue =
            activeLevel === 'province' ? province
                : activeLevel === 'district' ? district
                    : ward;

        const handleSelect =
            activeLevel === 'province' ? onSelectProvince
                : activeLevel === 'district' ? onSelectDistrict
                    : onSelectWard;

        return (
            <View style={styles.pickerContainer}>
                {/* Picker header with back button */}
                <View style={styles.pickerHeader}>
                    <TouchableOpacity
                        style={styles.backBtn}
                        onPress={closeLevel}
                        activeOpacity={0.7}
                    >
                        <Icon name="ChevronLeft" size={24} color="#454749" />
                    </TouchableOpacity>
                    <Text style={styles.pickerTitle}>{LEVEL_TITLES[activeLevel]}</Text>
                    <View style={styles.spacer} />
                </View>

                <LocationPickerList
                    level={activeLevel}
                    selectedProvince={province}
                    selectedDistrict={district}
                    currentValue={currentValue}
                    onSelect={handleSelect}
                    placeholder="Tìm kiếm..."
                    showAllOption={activeLevel === 'province'}
                />
            </View>
        );
    }

    // ── Default mode: 3 SelectField cascades ─────────────────────────────────
    return (
        <View style={styles.container}>
            <Text style={styles.sectionTitle}>Khu vực</Text>

            <SelectField
                label="Tỉnh / Thành"
                value={province?.name ?? null}
                onPress={openProvince}
            />

            <View
                style={!province ? styles.disabledWrapper : undefined}
                pointerEvents={!province ? 'none' : 'auto'}
            >
                <SelectField
                    label="Quận / Huyện"
                    value={district?.name ?? null}
                    onPress={openDistrict}
                />
            </View>

            <View
                style={!district ? styles.disabledWrapper : undefined}
                pointerEvents={!district ? 'none' : 'auto'}
            >
                <SelectField
                    label="Phường / Xã"
                    value={ward?.name ?? null}
                    onPress={openWard}
                />
            </View>
        </View>
    );
};

export default React.memo(LocationSection);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 16,
        paddingTop: 4,
        paddingBottom: 16,
        gap: 16,
    },
    sectionTitle: {
        paddingTop: 13,
        fontSize: 20,
        fontWeight: '700',
        color: '#212325',
    },
    disabledWrapper: {
        opacity: 0.4,
    },
    pickerContainer: {
        flex: 1,
    },
    pickerHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 12,
    },
    backBtn: {
        width: 36,
        height: 36,
        alignItems: 'center',
        justifyContent: 'center',
    },
    pickerTitle: {
        flex: 1,
        textAlign: 'center',
        fontSize: 20,
        fontWeight: '700',
        color: '#212325',
    },
    spacer: {
        width: 36,
    },
});

