import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useRouter } from 'expo-router';

import { useGetSuggestsJobs } from '@/hooks/services/use-job-service';
import { useGetLocations } from '@/hooks/services/use-location-service';
import { useFilterOptions } from '@/hooks/use-filter-options';
import { useFilterStore } from '@/store/use-filter-store';
import { JobSuggests } from '@/types/job-dto';
import { Location } from '@/types/location-dto';
import SearchInput from '@/components/ui/search-input';

// ── Constants ────────────────────────────────────────────────────────────────

const HOT_TITLE = 'Các vị trí đang hot';

const HOT_KEYWORDS: string[] = [
    'Java developer',
    'Tài xế',
    'Thu ngân',
    'Nhân viên giao hàng',
    'Điều dưỡng',
];

// ── Types ────────────────────────────────────────────────────────────────────

type SuggestItem = JobSuggests | string;

interface KeywordItemProps {
    item: SuggestItem;
    prefix?: string;
    onPress: (item: SuggestItem) => void;
}

interface SuggestionGroupProps {
    title: string;
    items: SuggestItem[];
    prefix?: string;
    onSelectItem: (item: SuggestItem) => void;
}

interface Props {
    value: string;
    onChange: (value: string) => void;
}

// ── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    scroll: { flex: 1 },
    scrollContent: {
        paddingHorizontal: 16,
        paddingBottom: 16,
        gap: 16,
    },
    sectionTitle: {
        paddingTop: 13,
        fontSize: 20,
        fontWeight: '700',
        color: '#212325',
    },
    group: { gap: 8 },
    groupTitle: {
        fontSize: 16,
        fontWeight: '400',
        color: '#595959',
        letterSpacing: 0.4,
    },
    keywordItem: {
        paddingVertical: 8,
        paddingHorizontal: 4,
    },
    keywordItemPressed: { opacity: 0.5 },
    keywordText: {
        flexDirection: 'row',
        alignItems: 'center',
        fontSize: 14,
        color: '#27272A',
        gap: 4,
    },
    prefix: { color: '#27272A' },
});

// ── KeywordItem ───────────────────────────────────────────────────────────────

const KeywordItem: React.FC<KeywordItemProps> = React.memo(({ item, prefix, onPress }) => {
    const label = typeof item === 'string' ? item : item.name;
    const handlePress = useCallback(() => onPress(item), [item, onPress]);
    const pressStyle = useCallback(
        ({ pressed }: { pressed: boolean }) => [styles.keywordItem, pressed && styles.keywordItemPressed],
        [],
    );

    return (
        <Pressable style={pressStyle} onPress={handlePress}>
            <View style={styles.keywordText}>
                {prefix ? <Text style={styles.prefix}>{prefix}</Text> : null}
                <Text>{label}</Text>
            </View>
        </Pressable>
    );
});

KeywordItem.displayName = 'KeywordItem';

// ── SuggestionGroup ───────────────────────────────────────────────────────────

const SuggestionGroup: React.FC<SuggestionGroupProps> = React.memo(
    ({ title, items, prefix, onSelectItem }) => (
        <View style={styles.group}>
            <Text style={styles.groupTitle}>{title}</Text>
            {items.map((item) => (
                <KeywordItem
                    key={typeof item === 'string' ? item : item.id.toString()}
                    item={item}
                    prefix={prefix}
                    onPress={onSelectItem}
                />
            ))}
        </View>
    ),
);

SuggestionGroup.displayName = 'SuggestionGroup';

// ── KeywordSection ────────────────────────────────────────────────────────────

const KeywordSection: React.FC<Props> = ({ value, onChange }) => {
    const inputRef = useRef<TextInput>(null);
    const router = useRouter();
    const { industries } = useFilterOptions();
    const { data: locationData } = useGetLocations();
    const recentKeywords = useFilterStore((s) => s.recentKeywords);

    // Tự động focus ô tìm kiếm khi component mount.
    useEffect(() => {
        const timer = setTimeout(() => inputRef.current?.focus(), 150);
        return () => clearTimeout(timer);
    }, []);

    // Debounce 250ms trước khi gọi API để tránh gọi liên tục khi người dùng gõ.
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const timer = setTimeout(() => setDebouncedValue(value), 250);
        return () => clearTimeout(timer);
    }, [value]);

    const { data: suggests } = useGetSuggestsJobs(
        { q: debouncedValue, limit: 5 },
        !!debouncedValue.trim(),
    );

    // Dùng kết quả API nếu có, ngược lại fallback về danh sách hot tĩnh.
    const hotItems = useMemo<SuggestItem[]>(
        () => (suggests?.length ? suggests : HOT_KEYWORDS),
        [suggests],
    );

    // Tra cứu tên tỉnh/huyện từ cache location theo id.
    const resolveLocation = useCallback(
        (cityId: number, districtId: number) => {
            const all = Object.values(locationData ?? {}) as Location[];
            const province = cityId ? (all.find((l) => l.id === cityId) ?? null) : null;
            const district = districtId ? (all.find((l) => l.id === districtId) ?? null) : null;
            return {
                province: province ? { id: province.id, name: province.name } : null,
                district: district ? { id: district.id, name: district.name } : null,
                ward: null,
            };
        },
        [locationData],
    );

    // Ghi từ khóa vào store, đóng modal, và đổ tên vào ô tìm kiếm.
    const handleSelectItem = useCallback(
        (item: SuggestItem) => {
            const name = typeof item === 'string' ? item : item.name;
            const store = useFilterStore.getState();
            store.setSearchKeyword(name);
            store.closeBasicFilter();
            onChange(name);
        },
        [onChange],
    );

    // Điều hướng đến listing với filter ngành nghề + địa điểm khi chọn gợi ý từ API.
    // Nếu là string fallback, xử lý như recent keyword.
    const handleSelectHotItem = useCallback(
        (item: SuggestItem) => {
            if (typeof item === 'string') {
                handleSelectItem(item);
                return;
            }

            if (!item.filter.category_id) return;

            // Tìm tên ngành nghề chuẩn từ danh sách industries theo category_id.
            const matchedIndustry = industries.find((ind) => ind.id === item.filter.category_id);
            const industryName = matchedIndustry?.name ?? item.name;

            const store = useFilterStore.getState();
            store.resetFilters();

            // Resolve tên tỉnh/huyện từ id trả về trong filter của gợi ý.
            const appliedLocation = (item.filter.city_id || item.filter.district_id)
                ? resolveLocation(item.filter.city_id, item.filter.district_id)
                : null;

            // Lưu từ khóa đã tìm kiếm vào store để hiển thị trong phần recent keywords.
            store.addRecentKeyword(item.name);

            store.setAppliedFilters({ industry: industryName, location: appliedLocation, keyword: item.name });
            store.closeBasicFilter();
            store.closeAdvancedFilter();
        },
        [industries, handleSelectItem, resolveLocation, router],
    );

    // Đã nhập ít nhất 1 ký tự: chỉ hiển thị gợi ý hot từ API.
    // Chưa nhập: hiển thị lịch sử gần đây (nếu có) rồi mới đến hot.
    const hasTyped = value.trim().length > 0;
    const showRecent = !hasTyped && recentKeywords.length > 0;

    return (
        <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
        >
            <Text style={styles.sectionTitle}>Tìm kiếm theo từ khóa</Text>

            <SearchInput value={value} onChange={onChange} inputRef={inputRef} />

            {showRecent && (
                <SuggestionGroup
                    title="Tìm kiếm gần đây"
                    items={recentKeywords.slice(0, 3)}
                    onSelectItem={handleSelectItem}
                />
            )}

            <SuggestionGroup
                title={HOT_TITLE}
                items={hasTyped ? hotItems : HOT_KEYWORDS}
                prefix="#"
                onSelectItem={handleSelectHotItem}
            />
        </ScrollView>
    );
};

export default React.memo(KeywordSection);

