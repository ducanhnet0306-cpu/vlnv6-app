import { toMillionLabel } from '@/lib/utils/salary';
import { useFilterStore } from '@/store/use-filter-store';
import { FilterModalProps } from '@/types/filter-modal';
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

export type ActiveView = 'main' | 'industry' | 'salary' | 'jobType';

export function useFilterLogic({ visible, onClose, onApply }: FilterModalProps) {
    // Chỉ subscribe action reset — giá trị store đọc tại thời điểm apply.
    const { resetFilters, resetSalary } = useFilterStore(useShallow((state) => ({
        resetFilters: state.resetFilters,
        resetSalary: state.resetSalary,
    })));

    const [activeView, setActiveView] = useState<ActiveView>('main');
    const [gender, setGender] = useState<string[]>([]);

    useEffect(() => {
        if (visible) setActiveView('main');
    }, [visible]);

    // Commit selectedSalary khi rời SalaryView, store luôn có giá trị mới nhất.
    const goMain = useCallback(() => {
        const s = useFilterStore.getState();
        useFilterStore.setState({ selectedSalary: commitSalary(s) });
        setActiveView('main');
    }, []);
    const openIndustry = useCallback(() => setActiveView('industry'), []);
    const openSalary = useCallback(() => setActiveView('salary'), []);
    const openJobType = useCallback(() => setActiveView('jobType'), []);

    const toggleGender = useCallback((option: string) => {
        setGender(prev => prev.includes(option) ? [] : [option]);
    }, []);

    // Đọc toàn bộ store tại thời điểm gọi → không bị stale closure.
    const handleApply = useCallback(() => {
        const s = useFilterStore.getState();
        const salary = commitSalary(s);
        if (salary !== s.selectedSalary) {
            useFilterStore.setState({ selectedSalary: salary });
        }
        onApply?.({
            industry: s.selectedIndustry,
            salary,
            jobType: s.selectedJobType,
            educationLevel: s.educationLevel,
            experience: s.experience,
            gender,
        });
        onClose();
    }, [onApply, onClose, gender]);

    const handleReset = useCallback(() => {
        resetFilters();
        resetSalary();
        setGender([]);
        goMain();
    }, [resetFilters, resetSalary, goMain]);

    const handleRequestClose = useCallback(() => {
        if (activeView !== 'main') {
            goMain();
        } else {
            onClose();
        }
    }, [activeView, goMain, onClose]);

    return {
        activeView,
        gender,
        goMain,
        openIndustry,
        openSalary,
        openJobType,
        toggleGender,
        handleApply,
        handleReset,
        handleRequestClose,
    };
}
