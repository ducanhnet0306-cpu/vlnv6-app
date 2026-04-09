import { toMillionLabel } from '@/lib/utils/salary';
import { HOME_DEFAULT_JOBTYPE_SLUG } from '@/constants/home';
import { useFilterStore } from '@/store/use-filter-store';
import type { AppliedFilters } from '@/types/filter-dto';
import { useRouter, useSegments } from 'expo-router';
import { useCallback, useState } from 'react';
import { InteractionManager } from 'react-native';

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

    // Commit selectedSalary khi rời SalaryView.
    // Guard: chỉ ghi nếu giá trị thay đổi → tránh Zustand notification thừa.
    const goMain = useCallback(() => {
        const s = useFilterStore.getState();
        const salary = commitSalary(s);
        if (s.selectedSalary !== salary) {
            useFilterStore.setState({ selectedSalary: salary });
        }
        setActiveView('main');
    }, []);
    const openIndustry = useCallback(() => setActiveView('industry'), []);
    const openSalary = useCallback(() => setActiveView('salary'), []);
    const openJobType = useCallback(() => setActiveView('jobType'), []);
    const openCity = useCallback(() => setActiveView('city'), []);
    const openDistrict = useCallback(() => setActiveView('district'), []);

    // Đóng modal TRƯỚC để animation chạy ngay, KHÔNG bị block bởi state update nặng.
    // InteractionManager delay việc ghi selectedSalary + appliedFilters sang sau khi
    // animation hoàn tất → modal đã unmount → không còn subscriber nào bị kéo vào re-render.
    // Double render trước đây xảy ra vì setState gộp cả close + data update → Zustand
    // notify 1 lần nhưng modal vẫn còn mounted → render 1; unmount → mount lần mở kế → render 2.
    const handleApply = useCallback(() => {
        // Bước 1: đóng modal ngay lập tức (1 Zustand notification nhỏ, modal unmount).
        useFilterStore.setState({ advancedFilterVisible: false });

        // Bước 2: sau khi animation xong, commit data vào store.
        // Lúc này FilterModalVisible đã unmount → setState chỉ notify Listing screen.
        InteractionManager.runAfterInteractions(() => {
            const s = useFilterStore.getState();
            const salary = commitSalary(s);
            const af = s.appliedFilters;
            const committed: AppliedFilters = {
                // Giữ lại trường do search filter modal quản lý
                keyword: af?.keyword ?? null,
                locationLabel: af?.locationLabel ?? null,
                // Trường do modal này quản lý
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
            // Gộp 1 setState → 1 Zustand notification → 1 React reconciliation pass.
            useFilterStore.setState({ selectedSalary: salary, appliedFilters: committed });
            redirectToListing();
        });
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

    // Back / vuốt: về main nếu đang ở sub-view, dismiss nếu đang ở main.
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
        openIndustry,
        openSalary,
        openJobType,
        openCity,
        openDistrict,
        handleApply,
        handleReset,
        handleDismiss,
        handleRequestClose,
        draftCount,
    };
}
