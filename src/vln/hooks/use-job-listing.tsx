import HighlightCards from '@/components/listing/highlight-cards';
import { getSalaryDisplay } from '@/lib/utils/salary-format';
import { useFilterStore } from '@/store/use-filter-store';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';

// Kiểu dữ liệu dùng chung
export interface AppliedFilters {
    industry?: string;
    salary?: string;
    jobType?: string;
    educationLevel?: string[];
    experience?: string[];
    keyword?: string | null;
    location: {
        province: { id: number | null; name: string } | null;
        district: { id: number | null; name: string } | null;
        ward: { id: number | null; name: string } | null;
    } | null;
    locationLabel?: string | null;
    gender?: string;
}

interface UrlSyncParams {
    sort?: string;
    cityId?: string;
    cityName?: string;
    districtId?: string;
    districtName?: string;
    keyword?: string;
    industryName?: string;
    gender?: string;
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
            const currentAppliedFilters = useFilterStore.getState().appliedFilters;
            setSelectedIndustry(industryName);
            setAppliedFilters({ ...(currentAppliedFilters ?? {}), industry: industryName });
        }
    }, [industryName, setSelectedIndustry, setAppliedFilters]);

    useEffect(() => () => { processedIndustryRef.current = null; }, []);
}

// Tính toán danh sách tag hiển thị các bộ lọc đang được áp dụng.
export function useFilterTags(appliedFilters: AppliedFilters | null) {
    return useMemo(() => {
        const af = appliedFilters;
        if (!af) return [];
        const tags: { label: string; type: string }[] = [];
        if (af.industry && af.industry !== 'Tất cả')
            tags.push({ label: af.industry, type: 'industry' });
        if (af.salary && af.salary !== 'Tất cả')
            tags.push({ label: getSalaryDisplay(af.salary, af.salary), type: 'salary' });
        if (af.jobType && af.jobType !== 'Tất cả')
            tags.push({ label: af.jobType, type: 'jobType' });
        af.educationLevel?.forEach((it) => tags.push({ label: it, type: 'education' }));
        af.experience?.forEach((it) => tags.push({ label: it, type: 'experience' }));
        if (af.location?.province && af.location.province.name !== 'Toàn quốc')
            tags.push({ label: af.location.province.name, type: 'province' });
        if (af.location?.district)
            tags.push({ label: af.location.district.name, type: 'district' });
        if (af?.gender)
            tags.push({ label: af?.gender, type: 'gender' });
        return tags;
    }, [appliedFilters]);
}

// Quản lý trạng thái hiển thị modal lọc / địa điểm và toàn bộ action handler liên quan.
export function useJobListingActions() {
    const router = useRouter();
    const [advancedFilterModalVisible, setAdvancedFilterModalVisible] = useState(false);
    const [basicFilterModalVisible, setBasicFilterModalVisible] = useState(false);
    const [locationModalVisible, setLocationModalVisible] = useState(false);

    const {
        resetLocation,
        setAppliedFilters,
        setLocationSelection,
        setSearchKeyword,
        resetFilters,
        removeFilter,
    } = useFilterStore.getState();

    // Xử lý tìm kiếm khi người dùng nhập từ khóa trên thanh SearchHeader
    const handleSearch = useCallback(
        (searchText: string) => setSearchKeyword(searchText),
        [setSearchKeyword],
    );

    // Xử lý khi người dùng xác nhận áp dụng bộ lọc.
    const handleFilterApply = useCallback(
        (filters: AppliedFilters) => {
            setAppliedFilters(filters);

            if (typeof filters.keyword === 'string') {
                setSearchKeyword(filters.keyword);
            }

            if (filters.location?.province || filters.location?.district) {
                setLocationSelection({
                    provinceName: filters.location?.province?.name ?? null,
                    provinceId: filters.location?.province?.id ?? null,
                    districtName: filters.location?.district?.name ?? null,
                    districtId: filters.location?.district?.id ?? null,
                });
            }
        },
        [setAppliedFilters, setLocationSelection, setSearchKeyword],
    );

    // Xử lý khi người dùng xác nhận chọn địa điểm từ LocationFilterModal
    const handleLocationApply = useCallback(
        (location: {
            provinceName?: string;
            provinceId?: number | null;
            districtName?: string | null;
            districtId?: number | null;
            wardName?: string | null;
            wardId?: number | null;
        }) => {
            if (!location.provinceName && !location.districtName && !location.wardName) {
                resetLocation();
                return;
            }
            setLocationSelection({
                provinceName: location.provinceName,
                provinceId: location.provinceId ?? null,
                districtName: location.districtName ?? null,
                districtId: location.districtId ?? null,
                wardName: location.wardName ?? null,
                wardId: location.wardId ?? null,
            });
        },
        [resetLocation, setLocationSelection],
    );

    // Quay về trang chủ, đồng thời reset toàn bộ bộ lọc và địa điểm
    const handleBackHome = useCallback(() => {
        resetLocation();
        resetFilters();
        router.replace('/');
    }, [resetLocation, resetFilters, router]);

    return {
        advancedFilterModalVisible,
        basicFilterModalVisible,
        locationModalVisible,
        setAdvancedFilterModalVisible,
        setBasicFilterModalVisible,
        setLocationModalVisible,
        handleSearch,
        handleFilterApply,
        handleLocationApply,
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
