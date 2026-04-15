import SearchHeader from '@/components/listing/search-header';
import { Icon } from '@/components/ui/icon';
import colors from '@/constants/colors';
import React, { useCallback } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// ─── Constants (no magic numbers) ────────────────────────────────────────────

const ICON_BACK_SIZE = 22;
const ICON_FILTER_SIZE = 16;
const ICON_CARET_SIZE = 14;
const BADGE_SIZE = 22;
const BACK_BTN_SIZE = 40;
const HIT_SLOP_SM = { top: 6, bottom: 6, left: 4, right: 4 } as const;
const HIT_SLOP_MD = { top: 8, bottom: 8, left: 8, right: 8 } as const;

// ─── Props ────────────────────────────────────────────────────────────────────

interface ListingHeaderProps {
    onBack: () => void;
    onSearch: (keyword: string) => void;
    onFilterPress: () => void;
    onLocationPress: () => void;
    filterCount: number;
    selectedLocation: string;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

interface FilterBtnProps {
    filterCount: number;
    onPress: () => void;
}

const FilterButton: React.FC<FilterBtnProps> = React.memo(({ filterCount, onPress }) => {
    const active = filterCount > 0;
    return (
        <View style={styles.filterBtnWrapper}>
            <TouchableOpacity
                style={[styles.filterBtn, active ? styles.filterBtnActive : styles.filterBtnDefault]}
                hitSlop={HIT_SLOP_SM}
                onPress={onPress}
                activeOpacity={0.7}
            >
                <Icon
                    name="Filter"
                    size={ICON_FILTER_SIZE}
                    color={active ? colors.primary : colors.text.main}
                />
                <Text style={[styles.filterBtnText, active && styles.filterBtnTextActive]}>
                    Lọc
                </Text>
            </TouchableOpacity>
            {active && (
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>{filterCount}</Text>
                </View>
            )}
        </View>
    );
});
FilterButton.displayName = 'FilterButton';

interface LocationBtnProps {
    label: string;
    onPress: () => void;
}

const LocationButton: React.FC<LocationBtnProps> = React.memo(({ label, onPress }) => (
    <TouchableOpacity
        style={styles.locationBtn}
        hitSlop={HIT_SLOP_SM}
        onPress={onPress}
        activeOpacity={0.7}
    >
        <Text style={styles.locationBtnText} numberOfLines={1}>
            {label}
        </Text>
        <Icon name="ChevronDown" size={ICON_CARET_SIZE} color={colors.text.main} />
    </TouchableOpacity>
));
LocationButton.displayName = 'LocationButton';

// ─── Root component ───────────────────────────────────────────────────────────

const ListingHeader: React.FC<ListingHeaderProps> = ({
    onBack,
    onSearch,
    onFilterPress,
    onLocationPress,
    filterCount,
    selectedLocation,
}) => {
    // Stable ref — doesn't change between renders
    const handleBack = useCallback(() => onBack(), [onBack]);

    return (
        <View style={styles.container}>
            {/* Row 1: back arrow + search input */}
            <View style={styles.searchRow}>
                <TouchableOpacity
                    style={styles.backBtn}
                    hitSlop={HIT_SLOP_MD}
                    onPress={handleBack}
                    activeOpacity={0.7}
                >
                    <Icon
                        name="ChevronLeft"
                        size={ICON_BACK_SIZE}
                        color={colors.darkest}
                        strokeWidth={2.5}
                    />
                </TouchableOpacity>

                <View style={styles.searchWrapper}>
                    <SearchHeader onSearch={onSearch} />
                </View>
            </View>

            {/* Row 2: filter + divider + location */}
            <View style={styles.actionRow}>
                <FilterButton filterCount={filterCount} onPress={onFilterPress} />
                <View style={styles.divider} />
                <LocationButton label={selectedLocation} onPress={onLocationPress} />
            </View>
        </View>
    );
};

export default React.memo(ListingHeader);

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    container: {
        paddingTop: 12,
        paddingBottom: 8,
        gap: 8,
        backgroundColor: '#ffffff',
    },

    // Row 1
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        gap: 8,
    },
    backBtn: {
        width: BACK_BTN_SIZE,
        height: BACK_BTN_SIZE,
        alignItems: 'center',
        justifyContent: 'center',
    },
    searchWrapper: {
        flex: 1,
    },

    // Row 2
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        gap: 8,
    },

    // Filter button
    filterBtnWrapper: {
        position: 'relative',
    },
    filterBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
    },
    filterBtnDefault: {
        backgroundColor: '#ffffff',
        borderColor: colors.background.border,
    },
    filterBtnActive: {
        backgroundColor: colors.background.tint,
        borderColor: colors.primary,
    },
    filterBtnText: {
        fontSize: 14,
        color: colors.text.main,
    },
    filterBtnTextActive: {
        color: colors.primary,
    },
    badge: {
        position: 'absolute',
        top: -8,
        right: -8,
        width: BADGE_SIZE,
        height: BADGE_SIZE,
        borderRadius: BADGE_SIZE / 2,
        backgroundColor: '#EF4444',
        alignItems: 'center',
        justifyContent: 'center',
    },
    badgeText: {
        color: '#ffffff',
        fontSize: 11,
        fontWeight: '700',
    },

    // Divider
    divider: {
        width: 1,
        height: 16,
        backgroundColor: colors.background.border,
    },

    // Location button
    locationBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.background.border,
        backgroundColor: '#ffffff',
        alignSelf: 'stretch',
        justifyContent: 'center',
    },
    locationBtnText: {
        fontSize: 14,
        color: colors.text.main,
        flexShrink: 1,
    },
});
