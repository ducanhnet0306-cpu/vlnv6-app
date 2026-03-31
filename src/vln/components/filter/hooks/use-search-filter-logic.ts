import { useCallback, useMemo, useReducer, useState, useEffect, useRef } from 'react';
import { LayoutAnimation, Platform, UIManager } from 'react-native';
import { useFilterStore } from '@/store/use-filter-store';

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

export interface SearchAppliedFilters {
    keyword: string | null;
    province: LocationItem | null;
    district: LocationItem | null;
    locationLabel: string | null;
    industry: string | null;
}

// (Đã loại bỏ reducer nội bộ không còn sử dụng để tránh code chết.)

// ─── Hook (logic cho Search Filter Modal) ──────────────────────────────────────

interface UseSearchFilterLogicProps {
    onClose: () => void;
    onApply?: (filters: SearchAppliedFilters) => void;
}

export function useSearchFilterLogic({ onClose, onApply }: UseSearchFilterLogicProps) {
    const [activeLevel, dispatchLevel] = useReducer(
        (_: LocationLevel, next: LocationLevel) => next,
        null,
    );
    const [expandedSection, dispatchExpanded] = useReducer(
        (_: ExpandedSection, next: ExpandedSection) => next,
        'keyword',  // default: keyword section open
    );
    // Đồng bộ hai chiều trực tiếp: subscribe từng trường riêng lẻ để cập nhật ổn định.
    const location = useFilterStore((s) => s.location);
    const searchKeyword = useFilterStore((s) => s.searchKeyword);
    const selectedIndustry = useFilterStore((s) => s.selectedIndustry);
    const setLocationSelection = useFilterStore((s) => s.setLocationSelection);
    const setSelectedIndustry = useFilterStore((s) => s.setSelectedIndustry);
    const setSearchKeyword = useFilterStore((s) => s.setSearchKeyword);
    const setAppliedFilters = useFilterStore((s) => s.setAppliedFilters);

    // State UI cục bộ cho ô từ khóa để tránh làm store đổi liên tục.
    // Đồng bộ vào store với debounce ngắn để các subscriber khác nhận giá trị ổn định.
    const [keywordInput, setKeywordInput] = useState<string>(searchKeyword ?? '');
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        // Keep local input in sync when store changes from elsewhere
        setKeywordInput(searchKeyword ?? '');
    }, [searchKeyword]);

    // Giá trị hiển thị cho vị trí (chuỗi đọc được) — được memo hóa.
    // Chỉ tính lại khi các trường location thay đổi.
    const locationLabel = useMemo<string | null>(() => {
        if (!location || !location.province) return null;
        const parts: string[] = [];
        if (location.district) parts.push(location.district.name);
        parts.push(location.province.name);
        return parts.join(', ');
    }, [location]);

    // ── Bộ chọn cấp độ vị trí (province / district) ──────────────────────────────

    const setActiveLevel = useCallback((level: LocationLevel) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        dispatchLevel(level);
    }, []);

    // ── Chuyển section (accordion) — quản lý trạng thái mở/đóng

    const setSection = useCallback((section: ExpandedSection) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        dispatchExpanded(section);
    }, []);

    // ── Các setter cho form (refs ổn định, tránh tạo object inline không cần thiết)

    // Setter có debounce: cập nhật input cục bộ ngay, sau debounce mới cập nhật store.
    const setKeyword = useCallback((v: string) => {
        setKeywordInput(v);
        if (debounceRef.current) clearTimeout(debounceRef.current as any);
        debounceRef.current = setTimeout(() => {
            setSearchKeyword(v);
            debounceRef.current = null;
        }, 250);
    }, [setSearchKeyword]);

    // Khi chọn tỉnh → tự động chuyển sang chọn quận (hoặc đóng picker nếu chọn "Toàn quốc").
    const handleSelectProvince = useCallback((item: LocationItem | null) => {
        // item === null nghĩa là chọn "Toàn quốc"
        setLocationSelection({
            provinceName: item ? item.name : 'Toàn quốc',
            provinceId: item ? item.id : null,
            districtName: null,
            districtId: null,
        });
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        dispatchLevel(item === null ? null : 'district');
    }, [setLocationSelection]);

    // Khi chọn quận → đóng picker sau khi chọn.
    const handleSelectDistrict = useCallback((item: LocationItem | null) => {
        // Gồm cả thông tin tỉnh hiện tại khi đặt quận để `setLocationSelection`
        // có thể tạo object `location` không-null. Nếu tỉnh không có, truyền null.
        setLocationSelection({
            provinceName: location?.province?.name ?? null,
            provinceId: location?.province?.id ?? null,
            districtName: item ? item.name : null,
            districtId: item ? item.id : null,
        });
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        dispatchLevel(null);
    }, [setLocationSelection, location]);

    const handleSelectIndustry = useCallback((item: string | null) => {
        setSelectedIndustry(item);
    }, [setSelectedIndustry]);

    // ── Áp dụng (Apply) / Đặt lại (Reset) ──────────────────────────────────────

    const handleApply = useCallback(() => {
        // Các trường store đã được cập nhật bởi các setter (keyword/location/industry).
        // Ở đây chỉ cập nhật `appliedFilters` cho các trường modal quản lý
        // (keyword, location, industry), giữ nguyên các bộ lọc khác.
        const s = useFilterStore.getState();
        const currentApplied = s.appliedFilters ?? {};
        const nextApplied = {
            ...currentApplied,
            keyword: (s.searchKeyword || '').trim() || null,
            location: s.location ?? null,
            locationLabel,
            industry: s.selectedIndustry ?? null,
        };
        // Persist merged applied filters
        useFilterStore.setState({ appliedFilters: nextApplied });
        // Close modal
        onClose();
    }, [locationLabel, onClose]);

    const handleReset = useCallback(() => {
        // Xóa chỉ các trường do modal này quản lý trong store.
        setSearchKeyword('');
        setLocationSelection({ provinceName: 'Toàn quốc', provinceId: null, districtName: null, districtId: null });
        setSelectedIndustry(null);

        // Chỉ xoá các trường này trong `appliedFilters`, giữ nguyên các trường khác.
        const currentApplied = useFilterStore.getState().appliedFilters ?? {};
        const nextApplied = {
            ...currentApplied,
            keyword: null,
            industry: null,
            location: null,
            locationLabel: null,
        };
        useFilterStore.setState({ appliedFilters: nextApplied });

        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        dispatchExpanded('keyword');
        dispatchLevel(null);
    }, [setSearchKeyword, setLocationSelection, setSelectedIndustry]);

    // Phím back / vuốt: đóng picker trước, nếu không có picker mở thì đóng modal.
    const handleRequestClose = useCallback(() => {
        if (activeLevel !== null) {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            dispatchLevel(null);
        } else {
            onClose();
        }
    }, [activeLevel, onClose]);

    // Dọn debounce khi component unmount.
    useEffect(() => () => { if (debounceRef.current) clearTimeout(debounceRef.current as any); }, []);

    return {
        activeLevel,
        expandedSection,
        // Trả về các giá trị theo dõi trực tiếp cho người dùng — `form` được tạo
        // từ các trường riêng lẻ (keyword/province/district/industry).
        form: {
            keyword: keywordInput,
            province: location ? location.province : null,
            district: location ? location.district : null,
            industry: selectedIndustry,
        } as SearchFormState,
        locationLabel,
        setActiveLevel,
        setSection,
        setKeyword,
        handleSelectProvince,
        handleSelectDistrict,
        handleSelectIndustry,
        handleApply,
        handleReset,
        handleRequestClose,
    };
}
