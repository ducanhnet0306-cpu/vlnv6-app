import React, { useCallback } from 'react';
import {
    ActivityIndicator,
    FlatList,
    ListRenderItemInfo,
    StyleProp,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewStyle,
} from 'react-native';

import { Icon } from '@/components/ui/icon';

// ─── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loader: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    listContent: {
        paddingBottom: 8,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: '#E5E5EA',
    },
    rowText: {
        flex: 1,
        fontSize: 15,
        color: '#1C1C1E',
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

// ─── Row dùng chung ────────────────────────────────────────────────────────────
interface FilterRowProps {
    label: string;
    isSelected: boolean;
    onPress: () => void;
    height?: number;
}

/**
 * Hàng item tái sử dụng: hiển thị nhãn + icon check khi được chọn.
 * Dùng chung cho LocationPickerList và SearchIndustryView.
 */
export const FilterRow: React.FC<FilterRowProps> = React.memo(
    ({ label, isSelected, onPress, height = 48 }) => (
        <TouchableOpacity
            style={[styles.row, { height }]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <Text
                style={[styles.rowText, isSelected && styles.rowTextSelected]}
                numberOfLines={1}
            >
                {label}
            </Text>
            {isSelected && <Icon name="Check" size={18} color="#1992F5" strokeWidth={2.5} />}
        </TouchableOpacity>
    ),
);

FilterRow.displayName = 'FilterRow';


/** Thông tin được truyền vào renderRow để consumer tự render hàng tùy ý. */
export interface FilterRowRenderInfo<T> {
    item: T;
    isSelected: boolean;
    label: string;
    onPress: () => void;
}

export interface FilterPickerListProps<T> {
    /** Danh sách item cần hiển thị (đã được lọc từ bên ngoài nếu cần). */
    data: T[];
    /** Xác định item có đang được chọn không. */
    isSelected: (item: T) => boolean;
    /** Lấy nhãn hiển thị của item. */
    getLabel: (item: T) => string;
    /** Callback khi người dùng nhấn chọn item. */
    onSelect: (item: T) => void;
    /**
     * Tuỳ chỉnh giao diện hàng.
     * Nếu không truyền → dùng FilterRow mặc định (label + check icon).
     * Dùng khi cần UI khác: avatar, count, badge, v.v.
     *
     * @example
     * renderRow={({ item, isSelected, onPress }) => (
     *   <IndustryRow item={item} isSelected={isSelected} onPress={onPress} />
     * )}
     */
    renderRow?: (info: FilterRowRenderInfo<T>) => React.ReactElement;
    /** Hàm tạo key duy nhất cho FlatList. Mặc định dùng index. */
    keyExtractor?: (item: T, index: number) => number | string;
    /** Chiều cao mỗi hàng (px) — dùng cho getItemLayout. Mặc định: 48. */
    itemHeight?: number;
    /** Component hiển thị ở đầu danh sách (thường là "Tất cả" / "Toàn quốc"). */
    ListHeaderComponent?: React.ReactElement | null;
    /** Văn bản hiển thị khi danh sách rỗng. */
    emptyText?: string;
    /** Hiển thị loading indicator thay danh sách. */
    isLoading?: boolean;
    contentContainerStyle?: StyleProp<ViewStyle>;
}

/**
 * FlatList tái sử dụng cho các màn hình chọn bộ lọc.
 * Generic: hoạt động với bất kỳ kiểu dữ liệu T nào.
 *
 * Có thể tuỳ chỉnh giao diện hàng qua prop `renderRow`.
 *
 * @example — dùng mặc định
 * <FilterPickerList<string>
 *   data={industries}
 *   getLabel={(item) => item}
 *   isSelected={(item) => item === selected}
 *   onSelect={setSelected}
 * />
 *
 * @example — tuỳ chỉnh hàng (avatar + count)
 * <FilterPickerList<Industry>
 *   data={industries}
 *   getLabel={(item) => item.name}
 *   isSelected={(item) => item.id === selectedId}
 *   onSelect={setSelected}
 *   renderRow={({ item, isSelected, onPress }) => (
 *     <IndustryRow item={item} isSelected={isSelected} onPress={onPress} />
 *   )}
 * />
 */
function FilterPickerListComponent<T>({
    data,
    isSelected,
    getLabel,
    onSelect,
    renderRow,
    keyExtractor,
    itemHeight = 48,
    ListHeaderComponent,
    emptyText = 'Không tìm thấy kết quả.',
    isLoading = false,
    contentContainerStyle,
}: FilterPickerListProps<T>) {
    const getItemLayout = useCallback(
        (_: ArrayLike<T> | null | undefined, index: number) => ({
            length: itemHeight,
            offset: itemHeight * index,
            index,
        }),
        [itemHeight],
    );

    const renderItem = useCallback(
        ({ item }: ListRenderItemInfo<T>) => (
            <InternalPressRow
                label={getLabel(item)}
                isSelected={isSelected(item)}
                item={item}
                onSelect={onSelect}
                height={itemHeight}
                renderRow={renderRow}
            />
        ),
        [getLabel, isSelected, onSelect, itemHeight, renderRow],
    );

    const defaultKeyExtractor = useCallback(
        (_item: T, index: number) => String(index),
        [],
    );

    if (isLoading) {
        return (
            <View style={styles.loader}>
                <ActivityIndicator color="#1992F5" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={data}
                renderItem={renderItem}
                keyExtractor={(item, index) => String((keyExtractor ?? defaultKeyExtractor)(item as T, index))}
                getItemLayout={getItemLayout}
                contentContainerStyle={contentContainerStyle ?? styles.listContent}
                keyboardShouldPersistTaps="handled"
                initialNumToRender={20}
                maxToRenderPerBatch={20}
                windowSize={5}
                removeClippedSubviews
                ListHeaderComponent={ListHeaderComponent}
                ListEmptyComponent={<Text style={styles.empty}>{emptyText}</Text>}
            />
        </View>
    );
}

// Cast để TypeScript nhận generic component không có React.FC wrapper.
export const FilterPickerList = FilterPickerListComponent as <T>(
    props: FilterPickerListProps<T>,
) => React.ReactElement;

// ─── Internal Row (tối ưu press per-item, tránh closure mới mỗi render) ────────

interface InternalPressRowProps<T> {
    label: string;
    isSelected: boolean;
    item: T;
    onSelect: (item: T) => void;
    height: number;
    renderRow?: (info: FilterRowRenderInfo<T>) => React.ReactElement;
}

function InternalPressRowComponent<T>({ label, isSelected, item, onSelect, height, renderRow }: InternalPressRowProps<T>) {
    const handlePress = useCallback(() => onSelect(item), [item, onSelect]);

    if (renderRow) {
        // Consumer tự render: truyền đủ thông tin để họ quyết định giao diện.
        return renderRow({ item, isSelected, label, onPress: handlePress });
    }

    return <FilterRow label={label} isSelected={isSelected} onPress={handlePress} height={height} />;
}

const InternalPressRow = InternalPressRowComponent as <T>(
    props: InternalPressRowProps<T>,
) => React.ReactElement;

