import { toMillionLabel } from '@/lib/utils/salary';
import { HOME_DEFAULT_JOBTYPE_SLUG } from '@/constants/home';
import { useFilterStore } from '@/store/use-filter-store';
import type { AppliedFilters } from '@/types/filter-dto';
import { useRouter, useSegments } from 'expo-router';
import { useCallback, useState } from 'react';

// Chuyển min/max input (dạng "11.000.000") sang hiển thị ngắn gọn "11 - 23 triệu".
function buildCustomSalaryDisplay(minInput: string, maxInput: string): string {
    const minLabel = minInput ? toMillionLabel(minInput) : '0';
    const maxLabel = maxInput ? toMillionLabel(maxInput) : '∞';
    return `${minLabel} - ${maxLabel} triệu`;
}

// Tính selectedSalary khi rời SalaryView: preset → label trực tiếp, custom → triệu, rỗng → null.
function commitSalary(s: ReturnType<typeof useFilterStore.getState>): string | null {
    if (s.salarySelectedRange) return s.salarySelectedRange;
    if (s.salaryMinInput || s.salaryMaxInput) {
        return buildCustomSalaryDisplay(s.salaryMinInput, s.salaryMaxInput);
    }
    return null;
}

// Selector đứng ngoài component (reference ốn định), trả về number → Zustand dùng === → không cần useShallow.
function selectDraftCount(s: ReturnType<typeof useFilterStore.getState>): number {
    let n = 0;
    if (s.selectedIndustry) n++;
    if (s.selectedSalary || s.salaryMinInput || s.salaryMaxInput) n++;
    if (s.selectedJobType) n++;
    if (s.educationLevel) n++;
    if (s.experience) n++;
    if (s.gender) n++;
    if (s.location?.province && s.location.province.name !== 'Toàn quốc') n++;
    return n;
}

export type ActiveView = 'main' | 'industry' | 'salary' | 'jobType' | 'city' | 'district';

export function useFilterLogic() {
    const router = useRouter();
    const segments = useSegments();
    // Action trong Zustand luôn ốn định → selector đơn lẻ không bao giờ trigger re-render.
    const resetFilters = useFilterStore(s => s.resetFilters);
    const closeAdvancedFilter = useFilterStore(s => s.closeAdvancedFilter);
    const isListingScreen = segments[0] === 'jobs';

    const redirectToListing = useCallback(() => {
        if (isListingScreen) return;
        router.push({
            pathname: '/jobs/[jobtype]',
            params: { jobtype: HOME_DEFAULT_JOBTYPE_SLUG },
        });
    }, [isListingScreen, router]);

    const draftCount = useFilterStore(selectDraftCount);

    const [activeView, setActiveView] = useState<ActiveView>('main');

    // Guard: chỉ ghi nếu giá trị thay đổi → tránh Zustand notification thừa.
    const goMain = useCallback(() => {
        if (activeView === 'salary') {
            const s = useFilterStore.getState();
            const salary = commitSalary(s);
            if (s.selectedSalary !== salary) {
                s.setSelectedSalary(salary);
            }
        }
        setActiveView('main');
    }, [activeView]);
    const goToCity = useCallback(() => setActiveView('city'), []);
    const openIndustry = useCallback(() => setActiveView('industry'), []);
    const openSalary = useCallback(() => setActiveView('salary'), []);
    const openJobType = useCallback(() => setActiveView('jobType'), []);
    const openDistrict = useCallback(() => setActiveView('district'), []);

    // Gộp tất cả vào 1 setState duy nhất → 1 Zustand notification → modal unmount ngay.
    // Modal dùng animationType="slide" → animation chạy native-side, không bị block bởi JS setState.
    const handleApply = useCallback(() => {
        const s = useFilterStore.getState();
        const salary = commitSalary(s);
        const af = s.appliedFilters;
        const committed: AppliedFilters = {
            keyword: af?.keyword ?? null,
            locationLabel: af?.locationLabel ?? null,
            industry: s.selectedIndustry,
            salary,
            salaryMinInput: s.salaryMinInput,
            salaryMaxInput: s.salaryMaxInput,
            salarySelectedRange: s.salarySelectedRange ?? null,
            jobType: s.selectedJobType,
            educationLevel: s.educationLevel,
            experience: s.experience,
            gender: s.gender,
            location: s.location,
        };

        useFilterStore.setState({
            advancedFilterVisible: false,
            selectedSalary: salary,
            appliedFilters: committed,
        });
        redirectToListing();
    }, [redirectToListing]);

    const handleReset = useCallback(() => {
        resetFilters();
        setActiveView('main');
    }, [resetFilters]);

    // Đóng mà không áp dụng filter — reset về main để lần sau không flash sub-view.
    const handleDismiss = useCallback(() => {
        setActiveView('main');
        closeAdvancedFilter();
    }, [closeAdvancedFilter]);

    // Back về main nếu đang ở sub-view, dismiss nếu đang ở main.
    const handleRequestClose = useCallback(() => {
        if (activeView !== 'main') {
            setActiveView('main');
        } else {
            handleDismiss();
        }
    }, [activeView, handleDismiss]);

    return {
        activeView,
        goMain,
        goToCity,
        openIndustry,
        openSalary,
        openJobType,
        openCity: goToCity,
        openDistrict,
        handleApply,
        handleReset,
        handleDismiss,
        handleRequestClose,
        draftCount,
    };
}
