import { Icon } from '@/components/ui/icon';
import { PaginationDots, usePaginationController } from '@/components/ui/pagination-dots';
import SvgIcon from '@/components/ui/svg-icon';
import { Text, View } from '@/components/ui/themed';
import colors from '@/constants/colors';
import { QuickLinkDto } from '@/types/filter-dto';
import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
    Dimensions,
    FlatList,
    ImageSourcePropType,
    LayoutChangeEvent,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import Animated, {
    cancelAnimation,
    Easing,
    FadeIn,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';


const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ITEMS_PER_PAGE = 6; // 3 cột × 2 hàng.
const COLUMNS = 3;
const GRID_HEIGHT = 276;

export interface JobCategoryGridProps {
    /** Danh sách ngành nghề từ API. */
    items: QuickLinkDto[];
    /** Kích thước hiển thị của mỗi icon (px, hình vuông). */
    iconDisplaySize?: number;
    /** Callback khi người dùng nhấn vào một item. */
    onPress?: (item: QuickLinkDto) => void;
}

// Các style.
const styles = StyleSheet.create({
    container: {
        width: '100%',
        height: GRID_HEIGHT,
        paddingBottom: 8,
    },
    content: {
        flex: 1,
    },
    flatlistWrapper: {
        flex: 1,
    },
    page: {
        width: SCREEN_WIDTH,
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    cell: {
        width: `${100 / COLUMNS}%`,
        alignItems: 'center',
        paddingVertical: 8,
    },
    iconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 6,
    },
    spriteWrapper: {
        overflow: 'hidden',
    },
    label: {
        maxWidth: 100,
        marginTop: 6,
    },
    dotsRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
        marginBottom: 2,
    },
    dot: {
        height: 6,
        borderRadius: 3,
    },
    dotActive: {
        width: 20,
        backgroundColor: colors.primary,
    },
    dotInactive: {
        width: 6,
        backgroundColor: '#c4c9d4',
    },
    hintWrapper: {
        position: 'absolute',
        right: 12,
        top: '50%',
        marginTop: -16,
        flexDirection: 'row',
        alignItems: 'center',
    },
});

// Các style.

// SwipeHint 
const SwipeHint = memo(() => {
    const translateX = useSharedValue(0);
    const opacity = useSharedValue(1);

    useEffect(() => {
        // Trượt qua lại sang trái để gợi ý vuốt.
        translateX.value = withRepeat(
            withSequence(
                withTiming(-14, { duration: 450, easing: Easing.inOut(Easing.quad) }),
                withTiming(0, { duration: 350, easing: Easing.inOut(Easing.quad) }),
                withTiming(-14, { duration: 450, easing: Easing.inOut(Easing.quad) }),
                withTiming(0, { duration: 350, easing: Easing.inOut(Easing.quad) }),
            ),
            -1,
            false
        );

        // Mờ dần sau 4 giây.
        const timer = setTimeout(() => {
            opacity.value = withTiming(0, { duration: 600 });
        }, 4000);

        return () => {
            clearTimeout(timer);
            cancelAnimation(translateX);
            cancelAnimation(opacity);
        };
    }, []);

    const animStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value }],
        opacity: opacity.value,
    }));

    return (
        <Animated.View style={[styles.hintWrapper, animStyle]} pointerEvents="none">
            <Icon name="ChevronLeft" size={20} color={colors.primary} />
            <Icon name="Hand" size={22} color={colors.primary} />
        </Animated.View>
    );
});

// JobCategoryGrid.
export const JobCategoryGrid: React.FC<JobCategoryGridProps> = memo(({
    items,
    iconDisplaySize = 64,
    onPress,
}) => {
    const [containerWidth, setContainerWidth] = useState(0);

    const handleLayout = useCallback((e: LayoutChangeEvent) => {
        const w = e.nativeEvent.layout.width;
        if (w > 0) setContainerWidth(prev => prev === w ? prev : w);
    }, []);

    // Chia items thành các trang 6 item.
    const pages = useMemo(() => {
        const result: QuickLinkDto[][] = [];
        for (let i = 0; i < items.length; i += ITEMS_PER_PAGE) {
            result.push(items.slice(i, i + ITEMS_PER_PAGE));
        }
        return result;
    }, [items]);

    const totalPages = pages.length;

    const { currentPage, handleManualScroll } = usePaginationController({
        totalPages,
        mode: 'manual',
        pageWidth: containerWidth,
    });

    const renderItem = useCallback(({ item: pageItems }: { item: QuickLinkDto[] }) => (
        <View style={[styles.page, { width: containerWidth }]}>
            {/* Đệm hàng để đủ 6 mục. */}
            {Array.from({ length: ITEMS_PER_PAGE }).map((_, idx) => {
                const categoryItem = pageItems[idx];
                if (!categoryItem) {
                    return <View key={`empty-${idx}`} style={styles.cell} />;
                }

                return (
                    <TouchableOpacity
                        key={categoryItem.id}
                        style={styles.cell}
                        onPress={() => onPress?.(categoryItem)}
                        activeOpacity={0.75}
                    >
                        {/* Biểu tượng. */}
                        <View style={[styles.iconContainer, { width: iconDisplaySize, height: iconDisplaySize }]}>
                            <SvgIcon id={categoryItem.id} size={iconDisplaySize} color={colors.primary} fallback="Briefcase" />
                        </View>

                        {/* Nhãn. */}
                        <Text
                            numberOfLines={2}
                            className="text-xs text-center text-text-dark leading-4"
                            style={[styles.label, { width: iconDisplaySize }]}
                        >
                            {categoryItem.name}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    ), [iconDisplaySize, onPress, containerWidth]);

    const keyExtractor = useCallback((_: any, i: number) => i.toString(), []);

    if (!items.length) return null;

    return (
        <View style={styles.container} onLayout={handleLayout}>
            {containerWidth > 0 && (
                <Animated.View entering={FadeIn.duration(300)} style={styles.content}>
                    {/* Swipeable grid. */}
                    <View style={styles.flatlistWrapper}>
                        <FlatList
                            data={pages}
                            horizontal
                            pagingEnabled
                            showsHorizontalScrollIndicator={false}
                            onScroll={handleManualScroll}
                            scrollEventThrottle={16}
                            keyExtractor={keyExtractor}
                            renderItem={renderItem}
                            getItemLayout={(_, index) => ({
                                length: containerWidth,
                                offset: containerWidth * index,
                                index,
                            })}
                            initialNumToRender={1}
                            maxToRenderPerBatch={2}
                            windowSize={3}
                        />

                        {/* Gợi ý vuốt. */}
                        {totalPages > 1 && <SwipeHint key="hint" />}
                    </View>

                    {/* Các chấm phân trang — luôn render để giữ chiều cao cố định. */}
                    <View style={styles.dotsRow}>
                        <PaginationDots
                            totalPages={totalPages > 1 ? totalPages : 0}
                            currentPage={currentPage}
                        />
                    </View>
                </Animated.View>
            )}
        </View>
    );
});
