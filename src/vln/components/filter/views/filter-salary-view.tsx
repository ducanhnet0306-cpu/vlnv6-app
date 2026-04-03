import { useFilterOptions } from '@/hooks/use-filter-options';
import { formatNumber, formatNumberWithSeparator, SalaryRangeOption } from '@/lib/utils/salary';
import { useFilterStore } from '@/store/use-filter-store';
import React, { useCallback, useEffect, useState } from 'react';
import {
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { KeyboardAwareFlatList } from 'react-native-keyboard-aware-scroll-view';

// ─── Constants ───────────────────────────────────────────────
const ITEM_HEIGHT = 50;

// ─── Styles ──────────────────────────────────────────────────
const styles = StyleSheet.create({
    contentContainer: { paddingBottom: 16 },
    header: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
    inputRow: { flexDirection: 'row', gap: 12, marginBottom: 8 },
    floatOuter: { flex: 1, position: 'relative' as const },
    floatLabelContainer: {
        position: 'absolute' as const,
        top: -8,
        left: 10,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 4,
        zIndex: 2,
    },
    floatLabelText: {
        fontSize: 11,
        color: '#084ab9',
        fontWeight: '500' as const,
        lineHeight: 16,
    },
    floatBorder: {
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 10,
        height: 46,
        justifyContent: 'center' as const,
        paddingHorizontal: 12,
    },
    floatBorderActive: { borderColor: '#084ab9' },
    floatInput: {
        fontSize: 14,
        color: '#262626',
        padding: 0,
        margin: 0,
        ...(Platform.OS === 'android' ? {
            textAlignVertical: 'center' as const,
            includeFontPadding: false,
        } : {}),
    },
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        height: ITEM_HEIGHT,
    },
    listItemSel: { backgroundColor: '#F5F7FA' },
    radio: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#D1D5DB',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    radioSel: { borderColor: '#084ab9' },
    radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#084ab9' },
    itemText: { flex: 1, fontSize: 14, color: '#111827' },
    listFooterContainer: { paddingTop: 16, paddingBottom: 28 },
    listFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: 40,
        marginHorizontal: 16,
        backgroundColor: '#1992F5',
        borderRadius: 20,
    },
    listFooterText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '500' as const,
    }
});

// ─── FloatingInput ────────────────────────────────────────────
interface FloatingInputProps {
    label: string;
    value: string;
    onChangeText: (v: string) => void;
    onBlur?: () => void;
}

const FloatingInput = React.memo<FloatingInputProps>(({ label, value, onChangeText, onBlur }) => (
    <View style={styles.floatOuter}>
        {value ? (
            <View style={styles.floatLabelContainer} pointerEvents="none">
                <Text style={styles.floatLabelText}>{label}</Text>
            </View>
        ) : null}
        <View style={[styles.floatBorder, !!value && styles.floatBorderActive]}>
            <TextInput
                style={styles.floatInput}
                value={value}
                placeholder={label}
                placeholderTextColor="#262626"
                keyboardType="numeric"
                onChangeText={onChangeText}
                onBlur={onBlur}
            />
        </View>
    </View>
));
FloatingInput.displayName = 'FloatingInput';

// ─── SalaryRangeItem ──────────────────────────────────────────
// Tự subscribe store → chỉ item được tap (và item cũ) re-render.
// renderSalaryItem của parent ổn định → FlatList không re-render toàn list.
interface RangeItemProps {
    range: SalaryRangeOption;
    onPress: (range: SalaryRangeOption) => void;
}

const SalaryRangeItem = React.memo<RangeItemProps>(({ range, onPress }) => {
    const selected = useFilterStore((s) => s.salarySelectedRange === range.label);
    const handlePress = useCallback(() => onPress(range), [onPress, range]);

    return (
        <TouchableOpacity
            style={[styles.listItem, selected && styles.listItemSel]}
            onPress={handlePress}
            activeOpacity={0.7}
        >
            <View style={[styles.radio, selected && styles.radioSel]}>
                {selected && <View style={styles.radioInner} />}
            </View>
            <Text style={styles.itemText}>{range.label}</Text>
        </TouchableOpacity>
    );
});
SalaryRangeItem.displayName = 'SalaryRangeItem';

// ─── SalaryListHeader ─────────────────────────────────────────
const SalaryListHeader: React.FC = React.memo(() => {
    // State cục bộ: tránh vòng feedback bridge mỗi keystroke.
    const [localMin, setLocalMin] = useState(() => useFilterStore.getState().salaryMinInput);
    const [localMax, setLocalMax] = useState(() => useFilterStore.getState().salaryMaxInput);

    // Đồng bộ store → local khi range được chọn/bỏ hoặc reset.
    const storeMin = useFilterStore((s) => s.salaryMinInput);
    const storeMax = useFilterStore((s) => s.salaryMaxInput);
    useEffect(() => { setLocalMin(storeMin); }, [storeMin]);
    useEffect(() => { setLocalMax(storeMax); }, [storeMax]);

    // Ghi vào store ngay mỗi keystroke (không debounce — đã xóa khỏi partialize).
    const handleMinChange = useCallback((text: string) => {
        const formatted = text ? formatNumberWithSeparator(formatNumber(text)) : '';
        setLocalMin(formatted);
        useFilterStore.setState({ salarySelectedRange: null, salaryMinInput: formatted });
    }, []);

    const handleMaxChange = useCallback((text: string) => {
        const formatted = text ? formatNumberWithSeparator(formatNumber(text)) : '';
        setLocalMax(formatted);
        useFilterStore.setState({ salarySelectedRange: null, salaryMaxInput: formatted });
    }, []);

    return (
        <View style={styles.header}>
            <View style={styles.inputRow}>
                <FloatingInput
                    label="Lương tối thiểu"
                    value={localMin}
                    onChangeText={handleMinChange}
                />
                <FloatingInput
                    label="Lương tối đa"
                    value={localMax}
                    onChangeText={handleMaxChange}
                />
            </View>
        </View>
    );
});
SalaryListHeader.displayName = 'SalaryListHeader';


const SalaryListFooter: React.FC<{ onApply: () => void }> = React.memo(({ onApply }) => {

    return (
        <View style={styles.listFooterContainer}>
            <Pressable style={styles.listFooter} onPress={onApply}>
                <Text style={styles.listFooterText}> Áp dụng</Text>
            </Pressable>
        </View>
    );
},);
SalaryListFooter.displayName = 'SalaryListFooter';

// ─── SalaryView ───────────────────────────────────────────────
export const SalaryView: React.FC<{ onApply: () => void }> = ({ onApply }) => {
    const { salaryRanges } = useFilterOptions();

    // Đọc store tại thời điểm gọi → zero deps → handler ổn định vĩnh viễn.
    const handleRangeSelect = useCallback((range: SalaryRangeOption) => {
        const state = useFilterStore.getState();
        if (state.salarySelectedRange === range.label) {
            // Bỏ chọn: xóa tất cả, useEffect đồng bộ inputs về rỗng.
            useFilterStore.setState({
                salarySelectedRange: null,
                salaryMinInput: '',
                salaryMaxInput: '',
            });
        } else {
            // Chọn: ghi range + min/max để radio và inputs hiển thị.
            // selectedSalary commit khi rời view tại goMain/handleApply.
            useFilterStore.setState({
                salarySelectedRange: range.label,
                salaryMinInput: range.min === 0
                    ? ''
                    : formatNumberWithSeparator((range.min * 1_000_000).toString()),
                salaryMaxInput: formatNumberWithSeparator((range.max * 1_000_000).toString()),
            });

        }
    }, []);

    const getItemLayout = useCallback((_: unknown, index: number) => ({
        length: ITEM_HEIGHT,
        offset: ITEM_HEIGHT * index,
        index,
    }), []);

    // renderSalaryItem ổn định → FlatList không re-render toàn list khi chọn.
    const renderSalaryItem = useCallback(({ item }: { item: SalaryRangeOption }) => (
        <SalaryRangeItem range={item} onPress={handleRangeSelect} />
    ), [handleRangeSelect]);

    return (
        <KeyboardAwareFlatList
            style={{ flex: 1 }}
            data={salaryRanges}
            keyExtractor={(r) => r.label}
            keyboardShouldPersistTaps="handled"
            initialNumToRender={20}
            maxToRenderPerBatch={20}
            windowSize={5}
            getItemLayout={getItemLayout}
            contentContainerStyle={styles.contentContainer}
            ListHeaderComponent={SalaryListHeader}
            ListFooterComponent={<SalaryListFooter onApply={onApply} />}
            renderItem={renderSalaryItem}
            enableOnAndroid={false}
            extraScrollHeight={16}
        />
    );
};

SalaryView.displayName = 'SalaryView';
