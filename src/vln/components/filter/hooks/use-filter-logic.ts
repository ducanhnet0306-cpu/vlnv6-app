import { toMillionLabel } from '@/lib/utils/salary';
import { useFilterStore } from '@/store/use-filter-store';
import type { AppliedFilters } from '@/types/filter-dto';
import { useCallback, useEffect, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';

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

export type ActiveView = 'main' | 'industry' | 'salary' | 'jobType' | 'city' | 'district';

export function useFilterLogic() {
    const { resetFilters, closeAdvancedFilter, syncDraftFromApplied } = useFilterStore(useShallow((state) => ({
        resetFilters: state.resetFilters,
        closeAdvancedFilter: state.closeAdvancedFilter,
        syncDraftFromApplied: state.syncDraftFromApplied,
    })));
    const visible = useFilterStore((s) => s.advancedFilterVisible);

    // Số trường đang có giá trị trong draft → binding lên nút "Tìm kiếm ngay".
    const draftCount = useFilterStore(useShallow((s) => {
        let n = 0;
        if (s.selectedIndustry) n++;
        if (s.selectedSalary || s.salaryMinInput || s.salaryMaxInput) n++;
        if (s.selectedJobType) n++;
        if (s.educationLevel.length > 0) n++;
        if (s.experience.length > 0) n++;
        if (s.gender) n++;
        if (s.location?.province && s.location.province.name !== 'Toàn quốc') n++;
        return n;
    }));

    const [activeView, setActiveView] = useState<ActiveView>('main');

    // Khi modal mở:
    // - appliedFilters có giá trị → restore về giá trị đã apply
    // - appliedFilters null → giữ draft cũ ("sticky draft" — user thấy lại những gì đã chọn dở)
    useEffect(() => {
        if (visible) {
            if (useFilterStore.getState().appliedFilters !== null) syncDraftFromApplied();
            setActiveView('main');
        }
    }, [visible, syncDraftFromApplied]);

    // Commit selectedSalary khi rời SalaryView, store luôn có giá trị mới nhất.
    const goMain = useCallback(() => {
        const s = useFilterStore.getState();
        useFilterStore.setState({ selectedSalary: commitSalary(s) });
        setActiveView('main');
    }, []);
    const openIndustry = useCallback(() => setActiveView('industry'), []);
    const openSalary = useCallback(() => setActiveView('salary'), []);
    const openJobType = useCallback(() => setActiveView('jobType'), []);
    const openCity = useCallback(() => setActiveView('city'), []);
    const openDistrict = useCallback(() => setActiveView('district'), []);

    // Đọc toàn bộ store tại thời điểm gọi → không bị stale closure.
    const handleApply = useCallback(() => {
        const s = useFilterStore.getState();
        const salary = commitSalary(s);
        if (salary !== s.selectedSalary) {
            useFilterStore.setState({ selectedSalary: salary });
        }
        const committed: AppliedFilters = {
            ...(s.appliedFilters ?? {}),
            industry: s.selectedIndustry,
            salary,
            salaryMinInput: s.salaryMinInput,
            salaryMaxInput: s.salaryMaxInput,
            jobType: s.selectedJobType,
            educationLevel: s.educationLevel,
            experience: s.experience,
            gender: s.gender,
            location: s.location,
        };
        s.setAppliedFilters(committed);
        closeAdvancedFilter();
    }, [closeAdvancedFilter]);

    const handleReset = useCallback(() => {
        resetFilters();
        goMain();
    }, [resetFilters, goMain]);

    // Đóng modal mà KHÔNG apply:
    // - appliedFilters có giá trị → restore về applied (hủy thay đổi draft chưa commit)
    // - appliedFilters null → giữ draft (để user thấy lại lần mở sau)
    const handleDismiss = useCallback(() => {
        if (useFilterStore.getState().appliedFilters !== null) syncDraftFromApplied();
        closeAdvancedFilter();
    }, [syncDraftFromApplied, closeAdvancedFilter]);

    // Nút back vật lý / vuốt: nếu đang ở sub-view thì về main, nếu đang ở main thì dismiss.
    const handleRequestClose = useCallback(() => {
        if (activeView !== 'main') {
            goMain();
        } else {
            handleDismiss();
        }
    }, [activeView, handleDismiss, goMain]);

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
