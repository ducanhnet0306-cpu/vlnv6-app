import { useCallback, useMemo, useState, useEffect, useRef } from 'react';
import { Platform, UIManager } from 'react-native';
import { useFilterStore } from '@/store/use-filter-store';
import { useAnimatedState } from './use-animated-state';
import { useShallow } from 'zustand/react/shallow';

// Bật LayoutAnimation trên Android.
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

// ─── Kiểu dữ liệu (Types) ──────────────────────────────────────────────────────

/** Cấp độ của bộ chọn khu vực đang mở (null = đóng). */
export type LocationLevel = 'province' | 'district' | null;
export type ExpandedSection = 'keyword' | 'location' | 'industry';

export interface LocationItem {
    id: number;
    name: string;
}

export interface SearchFormState {
    keyword: string;
    province: LocationItem | null;
    district: LocationItem | null;
    industry: string | null;
}


// ─── Hook (logic cho Search Filter Modal) ──────────────────────────────────────

export function useSearchFilterLogic() {
    // basicFilterVisible cần riêng — khởiđộng effect theo dõi một giá trị boolean duy nhất.
    const basicFilterVisible = useFilterStore((s) => s.basicFilterVisible);
    // Nhóm các state field cần re-render vào một subscription duy nhất bằng useShallow.
    const { location, searchKeyword, selectedIndustry } = useFilterStore(useShallow((s) => ({
        location: s.location,
        searchKeyword: s.searchKeyword,
        selectedIndustry: s.selectedIndustry,
    })));
    // Actions có reference ổn định trong Zustand — lấy qua getState() không tạo subscription.

    const [activeLevel, setActiveLevel] = useAnimatedState<LocationLevel>(null);
    const [expandedSection, setSection] = useAnimatedState<ExpandedSection>('keyword');
    // State UI cục bộ cho ô từ khóa để tránh làm store đổi liên tục.
    // Đồng bộ vào store với debounce ngắn để các subscriber khác nhận giá trị ổn định.
    const [keywordInput, setKeywordInput] = useState<string>(() => useFilterStore.getState().searchKeyword ?? '');
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    // Ref luôn giữ giá trị hiện tại của keywordInput — dùng trong handleDismiss (không cần dep).
    const keywordInputRef = useRef(keywordInput);
    useEffect(() => { keywordInputRef.current = keywordInput; }, [keywordInput]);

    useEffect(() => {
        // Đồng bộ lại input khi store thay đổi từ nơi khác (ví dụ: syncDraftFromApplied).
        setKeywordInput(searchKeyword ?? '');
    }, [searchKeyword]);

    // Khi modal mở:
    // - appliedFilters có giá trị → restore về applied (bao gồm keyword)
    // - appliedFilters null → giữ draft cũ ("sticky draft")
    useEffect(() => {
        if (basicFilterVisible) {
            if (useFilterStore.getState().appliedFilters !== null) {
                useFilterStore.getState().syncDraftFromApplied({ syncKeyword: true });
            }
            // keywordInput tự cập nhật qua useEffect theo dõi searchKeyword nếu sync xảy ra.
        }
    }, [basicFilterVisible]);

    // Giá trị hiển thị cho vị trí (chuỗi đọc được) — được memo hóa.
    // Chỉ tính lại khi các trường location thay đổi.
    const locationLabel = useMemo<string | null>(() => {
        if (!location || !location.province) return null;
        const parts: string[] = [];
        if (location.district) parts.push(location.district.name);
        parts.push(location.province.name);
        return parts.join(', ');
    }, [location]);

    // Setter có debounce: cập nhật input cục bộ ngay, sau debounce mới cập nhật store.
    // Không cần dep → handler ổn định vĩnh viễn.
    const setKeyword = useCallback((v: string) => {
        setKeywordInput(v);
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            useFilterStore.getState().setSearchKeyword(v);
            debounceRef.current = null;
        }, 250);
    }, []);

    // Khi chọn tỉnh → tự động chuyển sang chọn quận (hoặc đóng picker nếu chọn "Toàn quốc").
    const handleSelectProvince = useCallback((item: LocationItem | null) => {
        useFilterStore.getState().setLocationSelection({
            provinceName: item ? item.name : 'Toàn quốc',
            provinceId: item ? item.id : null,
            districtName: null,
            districtId: null,
        });
        setActiveLevel(item === null ? null : 'district');
    }, [setActiveLevel]);

    // Khi chọn quận → đóng picker sau khi chọn.
    const handleSelectDistrict = useCallback((item: LocationItem | null) => {
        const currentLocation = useFilterStore.getState().location;
        useFilterStore.getState().setLocationSelection({
            provinceName: currentLocation?.province?.name ?? null,
            provinceId: currentLocation?.province?.id ?? null,
            districtName: item ? item.name : null,
            districtId: item ? item.id : null,
        });
        setActiveLevel(null);
    }, [setActiveLevel]);

    // ── Áp dụng (Apply) / Đặt lại (Reset) ──────────────────────────────────────

    const handleApply = useCallback(() => {
        // Cập nhật `appliedFilters` chỉ cho các trường modal quản lý
        // (keyword, location, industry), giữ nguyên các bộ lọc khác.
        const s = useFilterStore.getState();
        const mergedFilters = {
            ...(s.appliedFilters ?? {}),
            keyword: (s.searchKeyword || '').trim() || null,
            location: s.location ?? null,
            locationLabel,
            industry: s.selectedIndustry ?? null,
        };
        s.setAppliedFilters(mergedFilters);
        s.closeBasicFilter();
    }, [locationLabel]);

    const handleReset = useCallback(() => {
        useFilterStore.getState().setSearchKeyword('');
        useFilterStore.getState().setLocationSelection({ provinceName: 'Toàn quốc', provinceId: null, districtName: null, districtId: null });
        useFilterStore.getState().setSelectedIndustry(null);

        // Chỉ xoá các trường này trong `appliedFilters`, giữ nguyên các trường khác.
        const { appliedFilters, setAppliedFilters } = useFilterStore.getState();
        setAppliedFilters({ ...(appliedFilters ?? {}), keyword: null, industry: null, location: null, locationLabel: null });

        // setSection / setActiveLevel đã tự kích hoạt LayoutAnimation qua useAnimatedState.
        setSection('keyword');
        setActiveLevel(null);
    }, [setSection, setActiveLevel]);

    // Đóng mà KHÔNG apply:
    // - appliedFilters có giá trị → hủy debounce + restore về applied
    // - appliedFilters null → flush keyword vào store ngay (giữ draft), đóng modal
    const handleDismiss = useCallback(() => {
        if (debounceRef.current) { clearTimeout(debounceRef.current); debounceRef.current = null; }
        if (useFilterStore.getState().appliedFilters !== null) {
            useFilterStore.getState().syncDraftFromApplied({ syncKeyword: true });
        } else {
            // Flush keyword hiện tại vào store để lần mở tiếp theo hiển thị đúng.
            useFilterStore.getState().setSearchKeyword(keywordInputRef.current);
        }
        useFilterStore.getState().closeBasicFilter();
    }, []);

    // Phím back / vuốt: đóng picker trước, nếu không có picker mở thì dismiss.
    const handleRequestClose = useCallback(() => {
        if (activeLevel !== null) {
            setActiveLevel(null);
        } else {
            handleDismiss();
        }
    }, [activeLevel, handleDismiss, setActiveLevel]);

    // Số trường đang có giá trị trong draft — binding lên nút "Tìm kiếm ngay".
    const draftCount = useMemo(() => {
        let n = 0;
        if (keywordInput.trim()) n++;
        if (location?.province && location.province.name !== 'Toàn quốc') n++;
        if (selectedIndustry) n++;
        return n;
    }, [keywordInput, location, selectedIndustry]);

    // Dọn debounce khi component unmount.
    useEffect(() => () => { if (debounceRef.current) clearTimeout(debounceRef.current); }, []);

    return {
        activeLevel,
        expandedSection,
        // Trả về các giá trị theo dõi trực tiếp cho người dùng — `form` được tạo
        // từ các trường riêng lẻ (keyword/province/district/industry).
        form: {
            keyword: keywordInput,
            province: location?.province ?? null,
            district: location?.district ?? null,
            industry: selectedIndustry,
        } as SearchFormState,
        locationLabel,
        setActiveLevel,
        setSection,
        setKeyword,
        handleSelectProvince,
        handleSelectDistrict,
        handleSelectIndustry: useFilterStore.getState().setSelectedIndustry,
        handleApply,
        handleReset,
        handleDismiss,
        handleRequestClose,
        draftCount,
    };
}
