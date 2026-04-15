import SelectField from '@/components/filter/select-field';
import { Icon } from '@/components/ui/icon';
import SearchInput from '@/components/ui/search-input';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LocationItem, LocationLevel } from '../hooks/use-search-filter-logic';
import LocationPickerList from './location-picker-list';

interface Props {
    province: LocationItem | null;
    district: LocationItem | null;
    ward: LocationItem | null;
    activeLevel: LocationLevel;
    setActiveLevel: (level: LocationLevel) => void;
    onSelectProvince: (item: LocationItem | null) => void;
    onSelectDistrict: (item: LocationItem | null) => void;
    onSelectWard: (item: LocationItem | null) => void;
}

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

    const [query, setQuery] = useState('');
    useEffect(() => {
        if (activeLevel !== null) setQuery('');
    }, [activeLevel]);

    const anim = useRef(new Animated.Value(0)).current;
    const lastLevelRef = useRef<NonNullable<LocationLevel>>('province');
    if (activeLevel !== null) {
        lastLevelRef.current = activeLevel;
    }
    const displayLevel = lastLevelRef.current;

    useEffect(() => {
        Animated.timing(anim, {
            toValue: activeLevel !== null ? 1 : 0,
            duration: 180,
            useNativeDriver: true,
        }).start();
    }, [anim, activeLevel]);

    const overlayTranslateY = anim.interpolate({
        inputRange: [0, 1],
        outputRange: [16, 0],
    });

    const currentValue =
        displayLevel === 'province' ? province
            : displayLevel === 'district' ? district
                : ward;

    const handleSelect =
        displayLevel === 'province' ? onSelectProvince
            : displayLevel === 'district' ? onSelectDistrict
                : onSelectWard;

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

            <Animated.View
                pointerEvents={activeLevel !== null ? 'auto' : 'none'}
                style={[
                    styles.pickerOverlay,
                    {
                        opacity: anim,
                        transform: [{ translateY: overlayTranslateY }],
                    },
                ]}
            >
                <Text style={styles.sectionTitle}>Khu vực</Text>

                <View style={styles.searchRow}>
                    <TouchableOpacity
                        style={styles.backBtn}
                        onPress={closeLevel}
                        activeOpacity={0.7}
                    >
                        <Icon name="ChevronLeft" size={24} color="#21272A" strokeWidth={2} />
                    </TouchableOpacity>
                    <SearchInput
                        value={query}
                        onChange={setQuery}
                        variant="pill"
                        placeholder="Tìm kiếm nhanh..."
                        autoFocus
                        style={styles.searchInputFlex}
                    />
                </View>

                <LocationPickerList
                    level={displayLevel}
                    selectedProvince={province}
                    selectedDistrict={district}
                    currentValue={currentValue}
                    onSelect={handleSelect}
                    query={query}
                    showAllOption={displayLevel === 'province'}
                />
            </Animated.View>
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
    pickerOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: '#ffffff',
        zIndex: 10,
        paddingHorizontal: 16,
        paddingTop: 4,
        paddingBottom: 16,
        gap: 16,
    },
    searchRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 4,
    },
    backBtn: {
        width: 36,
        height: 48,
        alignItems: 'flex-start',
        justifyContent: 'center',
    },
    searchInputFlex: {
        flex: 1,
    },
});
