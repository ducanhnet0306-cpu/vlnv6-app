import HighlightCards from '@/components/listing/highlight-cards';
import { getSalaryDisplay } from '@/lib/utils/salary-format';
import { useGenderLabel } from '@/hooks/use-gender-label';
import { useFilterStore } from '@/store/use-filter-store';
import type { AppliedFilters } from '@/types/filter-dto';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { View } from 'react-native';

export type { AppliedFilters };

interface UrlSyncParams {
    sort?: string;
    cityId?: string;
    cityName?: string;
    districtId?: string;
    districtName?: string;
    keyword?: string;
    industryName?: string;
}

// Đọc các tham số tìm kiếm từ URL và đồng bộ vào filter store.
// Chỉ xử lý side-effects — không trả về giá trị.
export function useJobListingUrlSync({
    sort,
    cityId,
    cityName,
    districtId,
    districtName,
    keyword,
    industryName,
}: UrlSyncParams) {
    const processedIndustryRef = useRef<string | null>(null);

    const {
        setSortBy,
        setSearchKeyword,
        setLocationSelection,
        setSelectedIndustry,
        setAppliedFilters,
    } = useFilterStore.getState();

    // Đồng bộ tham số sắp xếp từ URL params: 'latest' → '1', 'default' → '0'
    useEffect(() => {
        if (!sort) return;
        if (sort === 'latest') { setSortBy('1'); return; }
        if (sort === 'default') { setSortBy('0'); return; }
        setSortBy(sort);
    }, [sort, setSortBy]);

    // Đồng bộ thông tin địa điểm (tỉnh/thành, quận/huyện) từ URL params vào store
    useEffect(() => {
        if (cityId || districtId || cityName || districtName) {
            setLocationSelection({
                provinceName: cityName ?? null,
                provinceId: cityId ? Number(cityId) : null,
                districtName: districtName ?? null,
                districtId: districtId ? Number(districtId) : null,
            });
        }
    }, [cityId, cityName, districtId, districtName, setLocationSelection]);

    // Đồng bộ từ khóa tìm kiếm từ URL params vào store
    useEffect(() => {
        if (typeof keyword === 'string' && keyword.trim()) setSearchKeyword(keyword);
    }, [keyword, setSearchKeyword]);

    // Đồng bộ ngành nghề từ URL params vào filter store
    useEffect(() => {
        if (industryName && industryName !== processedIndustryRef.current) {
            processedIndustryRef.current = industryName;
            const af = useFilterStore.getState().appliedFilters;
            setSelectedIndustry(industryName);
            setAppliedFilters({
                keyword: af?.keyword ?? null,
                locationLabel: af?.locationLabel ?? null,
                industry: industryName,
                salary: af?.salary ?? null,
                salaryMinInput: af?.salaryMinInput ?? '',
                salaryMaxInput: af?.salaryMaxInput ?? '',
                salarySelectedRange: af?.salarySelectedRange ?? null,
                jobType: af?.jobType ?? null,
                educationLevel: af?.educationLevel ?? null,
                experience: af?.experience ?? null,
                gender: af?.gender ?? null,
                location: af?.location ?? null,
            });
        }
    }, [industryName, setSelectedIndustry, setAppliedFilters]);

    useEffect(() => () => { processedIndustryRef.current = null; }, []);
}

const INDUSTRY_ALL_VALUES = new Set(['Tất cả', 'Tất cả ngành nghề']);

// Tính toán danh sách tag hiển thị các bộ lọc đang được áp dụng.Trả về { tags, count }
export function useFilterTags(appliedFilters: AppliedFilters | null) {
    const genderLabel = useGenderLabel(appliedFilters?.gender);

    return useMemo(() => {
        const af = appliedFilters;
        if (!af) return { tags: [], count: 0 };
        const tags: { label: string; type: string }[] = [];

        if (af.industry && !INDUSTRY_ALL_VALUES.has(af.industry))
            tags.push({ label: af.industry, type: 'industry' });
        if (af.salary && af.salary !== 'Tất cả')
            tags.push({ label: getSalaryDisplay(af.salary, af.salary), type: 'salary' });
        if (af.jobType && af.jobType !== 'Tất cả')
            tags.push({ label: af.jobType, type: 'jobType' });

        if (af.educationLevel) tags.push({ label: af.educationLevel, type: 'education' });
        if (af.experience) tags.push({ label: af.experience, type: 'experience' });

        // Location: 1 tag duy nhất dù có cả tỉnh + quận hay chỉ tỉnh.
        if (af.location?.province && af.location.province.name !== 'Toàn quốc') {
            const parts = [af.location.district?.name, af.location.province.name].filter(Boolean);
            tags.push({ label: parts.join(', '), type: 'location' });
        }

        if (genderLabel)
            tags.push({ label: genderLabel, type: 'gender' });

        return { tags, count: tags.length };
    }, [appliedFilters, genderLabel]);
}

// Quản lý trạng thái hiển thị modal lọc / địa điểm và toàn bộ action handler liên quan.
export function useJobListingActions() {
    const router = useRouter();

    // Visibility cho filter modal được quản lý trong store — chỉ cần lấy action mở.
    const openAdvancedFilter = useFilterStore((s) => s.openAdvancedFilter);
    const openBasicFilter = useFilterStore((s) => s.openBasicFilter);

    const { resetLocation, resetFilters, removeFilter } = useFilterStore.getState();

    // Quay về trang chủ, đồng thời reset toàn bộ bộ lọc và địa điểm
    const handleBackHome = useCallback(() => {
        resetLocation();
        resetFilters();
        router.replace('/');
    }, [resetLocation, resetFilters, router]);

    return {
        openAdvancedFilter,
        openBasicFilter,
        handleBackHome,
        removeFilter,
    };
}

// Trả về node header danh sách và cờ hiển thị lưới ngành nghề
// Dựa trên chế độ hiển thị hiện tại (best / suitable).
export function useListingMode(mode?: 'best' | 'suitable') {
    const listHeader = useMemo(() => {
        if (mode === 'best')
            return (
                <View style={{ backgroundColor: '#f1f5f9' }}>
                    <HighlightCards
                        variant="best"
                        title="Việc làm tốt nhất"
                        description="Những công việc nổi bật với phúc lợi tốt và môi trường chuyên nghiệp."
                        bullets={['Phúc lợi tốt', 'Môi trường chuyên nghiệp', 'Cơ hội ổn định']}
                    />
                </View>
            );
        if (mode === 'suitable')
            return (
                <View style={{ backgroundColor: '#f1f5f9' }}>
                    <HighlightCards
                        variant="suitable"
                        title="Việc làm phù hợp"
                        description="Những công việc phù hợp nhất với kỹ năng và kinh nghiệm của bạn."
                        bullets={['Cập nhật mỗi ngày', 'Dành cho bạn', 'Việc hot mỗi ngày']}
                    />
                </View>
            );
        return undefined;
    }, [mode]);

    return {
        listHeader,
        showCategoryGrid: mode !== 'best' && mode !== 'suitable',
    };
}
