import { Icon } from '@/components/ui/icon';
import { Text, View } from '@/components/ui/themed';
import colors from '@/constants/colors';
import { QuickLinkDto } from '@/types/filter-dto';
import { Image } from 'expo-image';
import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
    Dimensions,
    FlatList,
    ImageSourcePropType,
    LayoutChangeEvent,
    NativeScrollEvent,
    NativeSyntheticEvent,
    Image as RNImage,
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
const GRID_HEIGHT = 290;

export interface JobCategoryGridProps {
    /** Danh sách ngành nghề từ API. */
    items: QuickLinkDto[];
    /** Ảnh sprite local, dùng require(). Ví dụ: require('@/assets/images/icons-sprite.png'). */
    spriteSource?: ImageSourcePropType;
    /** Kích thước mỗi ô icon trong sprite sheet (px). Dùng để tính scale. */
    iconSpriteSize?: number;
    /** Kích thước hiển thị của mỗi icon (px, hình vuông). */
    iconDisplaySize?: number;
    /** Tổng chiều rộng của ảnh sprite (px). */
    spriteSheetWidth?: number;
    /** Tổng chiều cao của ảnh sprite (px). */
    spriteSheetHeight?: number;
    /** Callback khi người dùng nhấn vào một item. */
    onPress?: (item: QuickLinkDto) => void;
}

interface SpriteIconProps {
    spriteSource: ImageSourcePropType;
    x: number;
    y: number;
    // Kích thước ô icon trong sprite (px). Dùng để tính scale. 
    iconSpriteSize: number;
    // Kích thước hiển thị.
    displaySize: number;
    // Tổng chiều rộng sprite sheet (px).
    sheetWidth: number;
    // Tổng chiều cao sprite sheet (px).
    sheetHeight: number;
}

// Styles 
const styles = StyleSheet.create({
    container: {
        width: '100%',
        height: GRID_HEIGHT,
        paddingBottom: 12,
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
        paddingVertical: 12,
    },
    iconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    spriteWrapper: {
        overflow: 'hidden',
    },
    label: {
        maxWidth: 100,
    },
    dotsRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
        marginBottom: 4,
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

// SpriteIcon 
const SpriteIcon = memo(({ spriteSource, x, y, iconSpriteSize, displaySize, sheetWidth, sheetHeight }: SpriteIconProps) => {
    // Lấy kích thước thực tế của ảnh local nếu chưa được truyền vào.
    const resolvedSize = useMemo(() => {
        try {
            const asset = RNImage.resolveAssetSource(spriteSource as any);
            return { w: asset.width, h: asset.height };
        } catch {
            return { w: sheetWidth, h: sheetHeight };
        }
    }, [spriteSource, sheetWidth, sheetHeight]);

    const scale = displaySize / iconSpriteSize;
    const scaledSheetW = resolvedSize.w * scale;
    const scaledSheetH = resolvedSize.h * scale;
    const offsetX = x * scale;
    const offsetY = y * scale;

    return (
        <View style={[styles.spriteWrapper, { width: displaySize, height: displaySize }]}>
            <Image
                source={spriteSource as any}
                style={{
                    width: scaledSheetW,
                    height: scaledSheetH,
                    position: 'absolute',
                    left: -offsetX,
                    top: -offsetY,
                }}
                contentFit="fill"
                cachePolicy="memory-disk"
            />
        </View>
    );
});

// SwipeHint 
const SwipeHint = memo(() => {
    const translateX = useSharedValue(0);
    const opacity = useSharedValue(1);

    useEffect(() => {
        // Trượt qua lại sang trái gợi ý swipe.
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

        // Mờ dần sau 4s.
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

// JobCategoryGrid 
export const JobCategoryGrid: React.FC<JobCategoryGridProps> = memo(({
    items,
    spriteSource,
    iconSpriteSize = 80,
    iconDisplaySize = 64,
    spriteSheetWidth = 420,
    spriteSheetHeight = 420,
    onPress,
}) => {
    const [currentPage, setCurrentPage] = useState(0);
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

    // cho đến trang cuối active mới di chuyển về vị trí 2.
    const dotWindow = useMemo(() => {
        if (totalPages <= 3) {
            return { start: 0, count: totalPages, activeIndex: currentPage };
        }
        let start: number;
        let activeIndex: number;
        if (currentPage === 0) {
            start = 0;
            activeIndex = 0; // vị trí 1.
        } else if (currentPage === totalPages - 1) {
            start = totalPages - 3;
            activeIndex = 2; // vị trí 3 (cuối).
        } else {
            // Active ở giữa (vị trí 2), window trượt theo.
            start = Math.min(currentPage - 1, totalPages - 3);
            activeIndex = 1;
        }
        return { start, count: 3, activeIndex };
    }, [currentPage, totalPages]);

    const handleScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (containerWidth <= 0) return;
        const page = Math.round(e.nativeEvent.contentOffset.x / containerWidth);
        setCurrentPage(prev => prev === page ? prev : page);
    }, [containerWidth]);

    const renderItem = useCallback(({ item: pageItems }: { item: QuickLinkDto[] }) => (
        <View style={[styles.page, { width: containerWidth }]}>
            {/* Padding rows to 6 items. */}
            {Array.from({ length: ITEMS_PER_PAGE }).map((_, idx) => {
                const categoryItem = pageItems[idx];
                if (!categoryItem) {
                    return <View key={`empty-${idx}`} style={styles.cell} />;
                }
                const iconX = categoryItem.icon_pos ? Number(categoryItem.icon_pos.x) : 0;
                const iconY = categoryItem.icon_pos ? Number(categoryItem.icon_pos.y) : 0;
                const hasSprite = !!spriteSource && !!categoryItem.icon_pos;

                return (
                    <TouchableOpacity
                        key={categoryItem.id}
                        style={styles.cell}
                        onPress={() => onPress?.(categoryItem)}
                        activeOpacity={0.75}
                    >
                        {/* Icon. */}
                        <View style={[styles.iconContainer, { width: iconDisplaySize, height: iconDisplaySize }]}>
                            {hasSprite ? (
                                <SpriteIcon
                                    spriteSource={spriteSource!}
                                    x={iconX}
                                    y={iconY}
                                    iconSpriteSize={iconSpriteSize}
                                    displaySize={iconDisplaySize}
                                    sheetWidth={spriteSheetWidth}
                                    sheetHeight={spriteSheetHeight}
                                />
                            ) : (
                                <Icon name="Briefcase" size={iconDisplaySize * 0.5} color={colors.primary} />
                            )}
                        </View>

                        {/* Label. */}
                        <Text
                            numberOfLines={2}
                            className="text-xs text-center text-text-dark leading-4"
                            style={styles.label}
                        >
                            {categoryItem.name}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    ), [spriteSource, iconSpriteSize, iconDisplaySize, spriteSheetWidth, spriteSheetHeight, onPress, containerWidth]);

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
                            onScroll={handleScroll}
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

                        {/* Swipe hint. */}
                        {totalPages > 1 && <SwipeHint key="hint" />}
                    </View>

                    {/* Pagination dots — luôn render để giữ chiều cao cố định. */}
                    <View style={styles.dotsRow}>
                        {totalPages > 1 && Array.from({ length: dotWindow.count }).map((_, i) => (
                            <View
                                key={dotWindow.start + i}
                                style={[
                                    styles.dot,
                                    i === dotWindow.activeIndex ? styles.dotActive : styles.dotInactive,
                                ]}
                            />
                        ))}
                    </View>
                </Animated.View>
            )}
        </View>
    );
});
