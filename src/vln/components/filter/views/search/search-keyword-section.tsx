import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { useGetSuggestsJobs } from '@/hooks/services/use-job-service';
import { useGetLocations } from '@/hooks/services/use-location-service';
import { useGetJobFilters } from '@/hooks/services/use-filter-service';
import { HOME_DEFAULT_JOBTYPE_SLUG } from '@/constants/home';
import { hotKeywordSuggestions } from '@/lib/data/mock-data';
import { useFilterStore } from '@/store/use-filter-store';
import { JobSuggests } from '@/types/job-dto';
import type { JobFilterResponse, LinkItem } from '@/types/job-filter-dto';
import { Location } from '@/types/location-dto';
import SearchInput from '@/components/ui/search-input';
import { usePathname, useRouter } from 'expo-router';

// ── Constants ────────────────────────────────────────────────────────────────

const HOT_TITLE = 'Các vị trí đang hot';

const HOT_KEYWORDS: SuggestItem[] = hotKeywordSuggestions;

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
    container: {
        flex: 1,
        gap: 16,
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    scrollContent: {
        gap: 16,
    },
    listScroll: {
        flex: 1,
    },
    sectionTitle: {
        paddingTop: 13,
        fontSize: 20,
        fontWeight: '700',
        color: '#212325',
    },
    group: { gap: 8 },
    groupItems: {
        paddingHorizontal: 8,
        gap: 8,
    },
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
        alignItems: 'flex-start',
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
            {title !== "" ? <Text style={styles.groupTitle}>{title}</Text> : null}
            <View style={styles.groupItems}>
                {items.map((item) => (
                    <KeywordItem
                        key={typeof item === 'string' ? item : item.id.toString()}
                        item={item}
                        prefix={prefix}
                        onPress={onSelectItem}
                    />
                ))}
            </View>
        </View>
    ),
);

SuggestionGroup.displayName = 'SuggestionGroup';

// ── KeywordSection ────────────────────────────────────────────────────────────

const KeywordSection: React.FC<Props> = ({ value, onChange }) => {
    const inputRef = useRef<TextInput>(null);
    const router = useRouter();
    const pathname = usePathname();
    const { data: filtersData } = useGetJobFilters();
    const { data: locationData } = useGetLocations();

    const industries = useMemo(() => {
        const links = Array.isArray((filtersData as JobFilterResponse)?.links)
            ? (filtersData as JobFilterResponse).links
            : (filtersData as { data?: JobFilterResponse })?.data?.links ?? [];
        return (Array.isArray(links) ? links : []).filter((item: LinkItem) => Boolean(item.name));
    }, [filtersData]);

    const recentKeywords = useFilterStore((s) => s.recentKeywords);
    const isListingScreen = pathname.startsWith('/jobs/');

    const redirectToListing = useCallback(() => {
        if (isListingScreen) return;
        router.push({
            pathname: '/jobs/[jobtype]',
            params: { jobtype: HOME_DEFAULT_JOBTYPE_SLUG },
        });
    }, [isListingScreen, router]);

    // Tự động focus ô tìm kiếm khi component mount.
    useEffect(() => {
        const timer = setTimeout(() => inputRef.current?.focus(), 150);
        return () => clearTimeout(timer);
    }, []);

    // Debounce 200ms trước khi gọi API để tránh gọi liên tục khi người dùng gõ.
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const timer = setTimeout(() => setDebouncedValue(value), 200);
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

    const locationById = useMemo(() => {
        const all = Object.values(locationData ?? {}) as Location[];
        return new Map<number, Location>(all.map((item) => [item.id, item]));
    }, [locationData]);

    // Tra cứu tên tỉnh/huyện từ cache location theo id để giữ đúng metadata location cho hot suggestions.
    const resolveLocation = useCallback(
        (cityId: number, districtId: number) => {
            const province = cityId ? (locationById.get(cityId) ?? null) : null;
            const district = districtId ? (locationById.get(districtId) ?? null) : null;
            return {
                province: province ? { id: province.id, name: province.name } : null,
                district: district ? { id: district.id, name: district.name } : null,
                ward: null,
            };
        }, 
        [locationById],
    );

    // Chọn keyword sẽ apply ngay (hoặc đóng modal tùy màn), 
    // chỉ giữ keyword + industry + location, reset toàn bộ filter nâng cao, 
    // và draft luôn sync lại từ appliedFilters khi mở modal.
    const handleSelectItem = useCallback(
        (item: SuggestItem) => {
            const name = typeof item === 'string' ? item : item.name;
            const store = useFilterStore.getState();
            const recent = recentKeywords.find((r) => r.keyword === name);
            const recentLocation = recent?.location ?? null;
            const recentIndustry = recent?.industry ?? null;

            const nextRecentKeywords = [
                { keyword: name, industry: recentIndustry, location: recentLocation },
                ...store.recentKeywords.filter((r) => r.keyword !== name),
            ].slice(0, 5);

            useFilterStore.setState({
                // Draft fields — reset toàn bộ để đồng bộ với appliedFilters mới.
                selectedIndustry: null,
                selectedSalary: null,
                selectedJobType: null,
                salaryMinInput: '',
                salaryMaxInput: '',
                salarySelectedRange: null,
                educationLevel: null,
                experience: null,
                gender: null,
                location: recentLocation,
                // appliedFilters — chỉ giữ 3 field thuộc basic scope.
                // Không spread appliedFilters cũ vì keyword mới là fresh search.
                appliedFilters: {
                    keyword: name,
                    industry: recentIndustry,
                    location: recentLocation,
                    locationLabel: null,
                    salary: null,
                    salaryMinInput: '',
                    salaryMaxInput: '',
                    salarySelectedRange: null,
                    jobType: null,
                    educationLevel: null,
                    experience: null,
                    gender: null,
                },
                recentKeywords: nextRecentKeywords,
                basicFilterVisible: false,
                advancedFilterVisible: false,
            });

            redirectToListing();
        },
        [recentKeywords, redirectToListing],
    );

    // Chọn gợi ý hot từ API — cùng quy tắc scope với handleSelectItem.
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
            // Resolve location từ id trả về trong filter để recent keywords và appliedFilters có đủ context.
            const appliedLocation = (item.filter.city_id || item.filter.district_id)
                ? resolveLocation(item.filter.city_id, item.filter.district_id)
                : null;

            const nextRecentKeywords = [
                { keyword: item.name, industry: industryName, location: appliedLocation },
                ...store.recentKeywords.filter((r) => r.keyword !== item.name),
            ].slice(0, 5);

            useFilterStore.setState({
                // Draft fields — reset toàn bộ để đồng bộ với appliedFilters mới.
                selectedIndustry: null,
                selectedSalary: null,
                selectedJobType: null,
                salaryMinInput: '',
                salaryMaxInput: '',
                salarySelectedRange: null,
                educationLevel: null,
                experience: null,
                gender: null,
                location: appliedLocation,
                // appliedFilters — chỉ giữ 3 field thuộc basic scope.
                // Không spread appliedFilters cũ vì hot keyword là fresh search.
                appliedFilters: {
                    keyword: item.name,
                    industry: industryName,
                    location: appliedLocation,
                    locationLabel: null,
                    salary: null,
                    salaryMinInput: '',
                    salaryMaxInput: '',
                    salarySelectedRange: null,
                    jobType: null,
                    educationLevel: null,
                    experience: null,
                    gender: null,
                },
                recentKeywords: nextRecentKeywords,
                basicFilterVisible: false,
                advancedFilterVisible: false,
            });

            redirectToListing();
        },
        [industries, handleSelectItem, redirectToListing, resolveLocation],
    );

    // Đã nhập ít nhất 1 ký tự: chỉ hiển thị gợi ý hot từ API.
    // Chưa nhập: hiển thị lịch sử gần đây (nếu có) rồi mới đến hot.
    const hasTyped = value.trim().length > 0;
    const showRecent = !hasTyped && recentKeywords.length > 0;

    return (
        <View style={styles.container}>
            <Text style={styles.sectionTitle}>Tìm kiếm theo từ khóa</Text>

            <SearchInput value={value} onChange={onChange} inputRef={inputRef} />

            <ScrollView
                style={styles.listScroll}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled
            >
                {showRecent && (
                    <SuggestionGroup
                        title="Tìm kiếm gần đây"
                        items={recentKeywords.map((r) => r.keyword).slice(0, 3)}
                        onSelectItem={handleSelectItem}
                    />
                )}

                <SuggestionGroup
                    title={hasTyped ? '' : HOT_TITLE}
                    items={hasTyped ? hotItems : HOT_KEYWORDS}
                    prefix={hasTyped ? '' : "#"}
                    onSelectItem={handleSelectHotItem}
                />
            </ScrollView>
        </View>
    );
};

export default React.memo(KeywordSection);

