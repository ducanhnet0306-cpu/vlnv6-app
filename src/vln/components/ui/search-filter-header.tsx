import { Icon } from '@/components/ui/icon';
import colors from '@/constants/colors';
import { useGenderLabel } from '@/hooks/use-gender-label';
import { useFilterStore } from '@/store/use-filter-store';
import React, { useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, Text, TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
    SharedValue,
    interpolate,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';

// ─── Constants ────────────────────────────────────────────────────────────────

const PILL_HEIGHT = 54;
const ICON_FILTER_SIZE = 24;
const ICON_BACK_SIZE = 24;
const BACK_BTN_SIZE = 24;
const BADGE_SIZE = 21;
const SCALE_PRESSED = 0.97;
const SCALE_DEFAULT = 1.0;
const SPRING_CONFIG = { damping: 15, stiffness: 300 } as const;
const HIT_SLOP_BACK = { top: 8, bottom: 8, left: 8, right: 8 } as const;

// ─── Props ────────────────────────────────────────────────────────────────────

interface SearchFilterHeaderProps {
    onPressAdvancedFilter: () => void;
    onPressBasicFilter: () => void;
    onBack?: () => void;
    isListingPage?: boolean;
    filterCount: number;
    containerStyle?: StyleProp<ViewStyle>;
    /** Optional — pass Reanimated SharedValue<number> from parent scroll handler */
    scrollY?: SharedValue<number> | null;
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    container: {
        width: '100%',
        alignSelf: 'stretch',
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 8,
        backgroundColor: '#ffffff',
    },
    row: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    backBtn: {
        width: BACK_BTN_SIZE,
        height: BACK_BTN_SIZE,
        alignItems: 'center',
        justifyContent: 'center',
    },
    pillWrapper: {
        flex: 1,
        minWidth: 0,
    },
    pill: {
        flexDirection: 'row',
        alignItems: 'center',
        height: PILL_HEIGHT,
        backgroundColor: '#ffffff',
        borderRadius: 999,
        paddingHorizontal: 16,
        paddingVertical: 12,
        // iOS shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 8,
        // Android (base value; animated style overrides at runtime)
        elevation: 3,
    },

    searchIconWrapper: {
        width: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },

    textBlock: {
        flex: 1,
        justifyContent: 'center',
        gap: 2,
        paddingHorizontal: 8,
    },
    textPrimary: {
        fontSize: 12,
        fontWeight: '400',
        color: "#697077",
        lineHeight: 16,
    },
    textSecondary: {
        fontSize: 11,
        fontWeight: '400',
        color: "#BFBFBF",
        lineHeight: 14,
    },

    filterIconWrapper: {
        position: 'relative',
    },
    filterIconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    badge: {
        position: 'absolute',
        top: -4,
        right: -7,
        minWidth: BADGE_SIZE,
        height: BADGE_SIZE - 5,
        borderRadius: BADGE_SIZE / 2.5,
        backgroundColor: '#CF1322',
        paddingHorizontal: 4,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
        borderColor: '#ffffff',
    },
    badgeText: {
        color: '#ffffff',
        fontSize: 10,
        fontWeight: '700',
        lineHeight: 12,
    },
});

// ─── Filter badge ─────────────────────────────────────────────────────────────

interface FilterIconProps {
    count: number;
    onPress: () => void;
}

const FilterIcon: React.FC<FilterIconProps> = React.memo(({ count, onPress }) => (
    <Pressable style={styles.filterIconWrapper} onPress={onPress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <View style={styles.filterIconContainer}>
            <Icon name="Funnel" size={ICON_FILTER_SIZE} color="#262626" />
        </View>
        {count > 0 && (
            <View style={styles.badge}>
                <Text style={styles.badgeText}>{count > 9 ? '9+' : count}</Text>
            </View>
        )}
    </Pressable>
));
FilterIcon.displayName = 'FilterIcon';

// ─── Main component ───────────────────────────────────────────────────────────
const SearchFilterHeader: React.FC<SearchFilterHeaderProps> = ({ onPressAdvancedFilter, onPressBasicFilter, onBack, filterCount, containerStyle, scrollY, isListingPage = false }) => {
    // Subscribe trực tiếp vào store — re-render mỗi khi appliedFilters thay đổi.
    const appliedFilters = useFilterStore((s) => s.appliedFilters);
    const genderLabel = useGenderLabel(appliedFilters?.gender);
    // Press scale animation
    const scale = useSharedValue(SCALE_DEFAULT);

    const summaryText = useMemo(() => {
        const parts: string[] = [];

        if (appliedFilters?.location?.province?.name) {
            parts.push(appliedFilters.location.district?.name || appliedFilters.location.province.name);
        }
        if (appliedFilters?.industry) parts.push(appliedFilters.industry);
        if (appliedFilters?.salary) parts.push(appliedFilters.salary);
        if (appliedFilters?.jobType) parts.push(appliedFilters.jobType);
        if (appliedFilters?.educationLevel) parts.push(appliedFilters.educationLevel);
        if (appliedFilters?.experience) parts.push(appliedFilters.experience);
        if (genderLabel) parts.push(genderLabel);

        return parts.length > 0 ? parts.slice(0, 2).join(', ') : 'Địa điểm, ngành nghề, mức lương...';
    }, [appliedFilters, genderLabel]);

    const handlePressIn = useCallback(() => {
        scale.value = withSpring(SCALE_PRESSED, SPRING_CONFIG);
    }, [scale]);

    const handlePressOut = useCallback(() => {
        scale.value = withSpring(SCALE_DEFAULT, SPRING_CONFIG);
    }, [scale]);

    // Animated pill style: scale on press + shadow interpolation from scroll
    const animatedPillStyle = useAnimatedStyle(() => {
        const shadowOpacity = scrollY
            ? interpolate(scrollY.value, [0, 60], [0.08, 0.18], 'clamp')
            : 0.08;

        return {
            transform: [{ scale: scale.value }],
            shadowOpacity,
            elevation: scrollY
                ? interpolate(scrollY.value, [0, 60], [3, 8], 'clamp')
                : 3,
        };
    });

    return (
        <View style={[styles.container, containerStyle]}>
            <View style={styles.row}>
                {isListingPage ? (onBack && (
                    <TouchableOpacity
                        style={styles.backBtn}
                        hitSlop={HIT_SLOP_BACK}
                        onPress={onBack}
                        activeOpacity={0.7}
                    >
                        <Icon
                            name="ChevronLeft"
                            size={ICON_BACK_SIZE}
                            color={colors.darkest}
                            strokeWidth={2.5}
                        />
                    </TouchableOpacity>
                )) :
                    <>
                        <View className="sz-icon-md items-center justify-center">
                            <Icon name="Menu" size={24} color="#262626" strokeWidth={2} />
                        </View>
                    </>
                }

                <Pressable style={styles.pillWrapper} onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={onPressBasicFilter}>
                    <Animated.View style={[styles.pill, animatedPillStyle]}>
                        {/* Placeholder text — 2 lines */}
                        <View style={styles.textBlock}>
                            <Text style={styles.textPrimary} numberOfLines={1}>
                                {appliedFilters?.keyword
                                    ? appliedFilters.keyword
                                    : 'Bạn đang cần tìm việc ?'
                                }
                            </Text>
                            <Text style={styles.textSecondary} numberOfLines={1}>
                                {summaryText}

                            </Text>
                        </View>
                    </Animated.View>
                </Pressable>

                <FilterIcon count={filterCount} onPress={onPressAdvancedFilter} />
            </View>
        </View >
    );
};

export default React.memo(SearchFilterHeader);


