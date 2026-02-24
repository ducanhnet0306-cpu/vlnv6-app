import { create } from 'zustand';

interface CommonState {
    // Trạng thái hiển thị modal
    industryModalVisible: boolean;
    salaryModalVisible: boolean;
    jobTypeModalVisible: boolean;
    provinceModalVisible: boolean;
    districtModalVisible: boolean;

    // Trạng thái dropdown
    sortDropdownOpen: boolean;

    // Vị trí cuộn thẻ SEO
    seoTagsScrollPosition: number;

    // Hành động
    setIndustryModalVisible: (visible: boolean) => void;
    setSalaryModalVisible: (visible: boolean) => void;
    setJobTypeModalVisible: (visible: boolean) => void;
    setProvinceModalVisible: (visible: boolean) => void;
    setDistrictModalVisible: (visible: boolean) => void;

    setSortDropdownOpen: (open: boolean) => void;

    setSeoTagsScrollPosition: (position: number) => void;
}

export const useCommonStore = create<CommonState>((set) => ({
    // Trạng thái ban đầu
    industryModalVisible: false,
    salaryModalVisible: false,
    jobTypeModalVisible: false,
    provinceModalVisible: false,
    districtModalVisible: false,

    sortDropdownOpen: false,

    seoTagsScrollPosition: 0,

    // Hành động
    setIndustryModalVisible: (visible) => set({ industryModalVisible: visible }),
    setSalaryModalVisible: (visible) => set({ salaryModalVisible: visible }),
    setJobTypeModalVisible: (visible) => set({ jobTypeModalVisible: visible }),
    setProvinceModalVisible: (visible) => set({ provinceModalVisible: visible }),
    setDistrictModalVisible: (visible) => set({ districtModalVisible: visible }),

    setSortDropdownOpen: (open) => set({ sortDropdownOpen: open }),

    setSeoTagsScrollPosition: (position) => set({ seoTagsScrollPosition: position }),
}));
