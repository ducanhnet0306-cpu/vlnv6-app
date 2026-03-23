import { create } from 'zustand';

interface CommonState {
    // Trạng thái hiển thị modal
    industryModalVisible: boolean;
    salaryModalVisible: boolean;
    jobTypeModalVisible: boolean;
    // (Note) province/district modal, sort dropdown and seo scroll
    // are intentionally managed locally in components to avoid
    // global re-renders.

    // Hành động
    setIndustryModalVisible: (visible: boolean) => void;
    setSalaryModalVisible: (visible: boolean) => void;
    setJobTypeModalVisible: (visible: boolean) => void;
    // (local UI state setters removed)
}

export const useCommonStore = create<CommonState>((set) => ({
    // Trạng thái ban đầu
    industryModalVisible: false,
    salaryModalVisible: false,
    jobTypeModalVisible: false,
    // local-only UI state removed from global store

    // Hành động
    setIndustryModalVisible: (visible) => set({ industryModalVisible: visible }),
    setSalaryModalVisible: (visible) => set({ salaryModalVisible: visible }),
    setJobTypeModalVisible: (visible) => set({ jobTypeModalVisible: visible }),
    // local UI setters removed
}));
