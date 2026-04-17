import { useCallback, useMemo, useState, useEffect, useRef } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { Platform, UIManager } from 'react-native';
import { useFilterStore } from '@/store/use-filter-store';
import type { AppliedFilters } from '@/types/filter-dto';
import { useAnimatedState } from './use-animated-state';
import { useShallow } from 'zustand/react/shallow';
import { HOME_DEFAULT_JOBTYPE_SLUG } from '@/constants/home';

// Bật LayoutAnimation trên Android.
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}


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


export function useSearchFilterLogic() {
    const router = useRouter();
    const segments = useSegments();
    const isListingScreen = segments[0] === 'jobs';
    // useShallow vì trả về object — chỉ re-render khi location hoặc selectedIndustry thực sự thay đổi.
    const { location, selectedIndustry } = useFilterStore(useShallow((s) => ({
        location: s.location,
        selectedIndustry: s.selectedIndustry,
    })));

    const [activeLevel, setActiveLevel] = useAnimatedState<LocationLevel>(null);
    const [expandedSection, setSection] = useAnimatedState<ExpandedSection>('keyword');
    // State cục bộ cho ô nhập từ khóa — ưu tiên appliedFilters.keyword vì hot/recent keyword
    // chỉ set appliedFilters mà không đứng vào searchKeyword.
    const [keywordInput, setKeywordInput] = useState<string>(() => {
        const s = useFilterStore.getState();
        return s.appliedFilters?.keyword ?? s.searchKeyword ?? '';
    });
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Chuỗi hiển thị vị trí, tính lại khi location thay đổi.
    const locationLabel = useMemo<string | null>(() => {
        if (!location || !location.province) return null;
        const parts: string[] = [];
        if (location.district) parts.push(location.district.name);
        parts.push(location.province.name);
        return parts.join(', ');
    }, [location]);

    // Debounce 250ms trước khi đẩy vào store — tránh update liên tục khi đang gõ.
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

    const handleApply = useCallback(() => {
        const s = useFilterStore.getState();
        const loc = s.location;
        // Tính inline để tránh locationLabel trong dep array — callback ổn định hơn.
        let locLabel: string | null = null;
        if (loc?.province) {
            const parts: string[] = [];
            if (loc.district) parts.push(loc.district.name);
            parts.push(loc.province.name);
            locLabel = parts.join(', ');
        }
        const af = s.appliedFilters;
        const merged: AppliedFilters = {
            // Giữ lại trường của advanced filter
            salary: af?.salary ?? null,
            salaryMinInput: af?.salaryMinInput ?? '',
            salaryMaxInput: af?.salaryMaxInput ?? '',
            salarySelectedRange: af?.salarySelectedRange ?? null,
            jobType: af?.jobType ?? null,
            educationLevel: af?.educationLevel ?? null,
            experience: af?.experience ?? null,
            gender: af?.gender ?? null,
            // Trường của modal này
            keyword: keywordInput.trim() || null,
            location: loc ?? null,
            locationLabel: locLabel,
            industry: s.selectedIndustry ?? null,
        };
        useFilterStore.setState({ appliedFilters: merged, basicFilterVisible: false });
        if (!isListingScreen) {
            router.push({
                pathname: '/jobs/[jobtype]',
                params: { jobtype: HOME_DEFAULT_JOBTYPE_SLUG },
            });
        }
    }, [isListingScreen, keywordInput, router]);

    const handleReset = useCallback(() => {
        const af = useFilterStore.getState().appliedFilters;
        if (debounceRef.current) { clearTimeout(debounceRef.current); debounceRef.current = null; }
        setKeywordInput('');
        // Gộp 1 setState — tránh reference instability từ spread.
        useFilterStore.setState({
            searchKeyword: '',
            location: null,
            selectedIndustry: null,
            appliedFilters: {
                // Giữ lại trường của advanced filter
                salary: af?.salary ?? null,
                salaryMinInput: af?.salaryMinInput ?? '',
                salaryMaxInput: af?.salaryMaxInput ?? '',
                salarySelectedRange: af?.salarySelectedRange ?? null,
                jobType: af?.jobType ?? null,
                educationLevel: af?.educationLevel ?? null,
                experience: af?.experience ?? null,
                gender: af?.gender ?? null,
                // Xóa trường của modal này
                keyword: null,
                industry: null,
                location: null,
                locationLabel: null,
            },
        });
        // LayoutAnimation tự kích hoạt qua useAnimatedState.
        setSection('keyword');
        setActiveLevel(null);
    }, [setSection, setActiveLevel]);

    // Đóng mà KHÔNG apply — giữ nguyên draft, chỉ hủy debounce đang chờ.
    const handleDismiss = useCallback(() => {
        if (debounceRef.current) { clearTimeout(debounceRef.current); debounceRef.current = null; }
        useFilterStore.getState().closeBasicFilter();
    }, []);

    // Back / vuốt: đóng picker trước, nếu không có thì dismiss.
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

    // Dep array rổng — action Zustand không bao giờ thay đổi.
    const handleSelectIndustry = useCallback((industry: string | null) => {
        useFilterStore.getState().setSelectedIndustry(industry);
    }, []);

    // Dọn debounce khi component unmount.
    useEffect(() => () => { if (debounceRef.current) clearTimeout(debounceRef.current); }, []);

    return {
        activeLevel,
        expandedSection,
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
        handleSelectIndustry,
        handleApply,
        handleReset,
        handleDismiss,
        handleRequestClose,
        draftCount,
    };
}
