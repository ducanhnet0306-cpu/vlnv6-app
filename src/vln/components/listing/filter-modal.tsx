import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, ActivityIndicator } from 'react-native';
import { SafeModal } from '@/components/ui/safe-modal';
import { Icon } from '../ui/icon';
import { SelectionModal } from './selection-modal';
import { RadioSelectionModal } from './radio-selection-modal';
import { SalarySelectionModal } from './salary-selection-modal';
import { useFilterStore } from '@/store/use-filter-store';
import { useCommonStore } from '@/store/use-comon-store';
import { getSalaryDisplay } from '@/lib/utils/salary-format';
import { useGetJobFilterConfig, useGetJobFilters } from '@/hooks/services/use-filter-service';
import { FilterModalProps } from '@/types/filter-modal';
import { useShallow } from 'zustand/react/shallow';
import {
    FILTER_ID_CONTRACT_TYPE,
    FILTER_ID_EDUCATION,
    FILTER_ID_EXPERIENCE,
    FILTER_ID_SALARY
} from '@/constants/filter';

export const FilterModal: React.FC<FilterModalProps> = ({ visible, onClose, onApply }) => {
    const {
        selectedIndustry,
        selectedSalary,
        selectedJobType,
        educationLevel,
        experience,
        setSelectedIndustry,
        setSelectedSalary,
        setSelectedJobType,
        setEducationLevel,
        setExperience,
        resetFilters,
    } = useFilterStore(useShallow((state) => ({
        selectedIndustry: state.selectedIndustry,
        selectedSalary: state.selectedSalary,
        selectedJobType: state.selectedJobType,
        educationLevel: state.educationLevel,
        experience: state.experience,
        setSelectedIndustry: state.setSelectedIndustry,
        setSelectedSalary: state.setSelectedSalary,
        setSelectedJobType: state.setSelectedJobType,
        setEducationLevel: state.setEducationLevel,
        setExperience: state.setExperience,
        resetFilters: state.resetFilters,
    })));

    const {
        industryModalVisible,
        salaryModalVisible,
        jobTypeModalVisible,
        setIndustryModalVisible,
        setSalaryModalVisible,
        setJobTypeModalVisible,
    } = useCommonStore(useShallow((state) => ({
        industryModalVisible: state.industryModalVisible,
        salaryModalVisible: state.salaryModalVisible,
        jobTypeModalVisible: state.jobTypeModalVisible,
        setIndustryModalVisible: state.setIndustryModalVisible,
        setSalaryModalVisible: state.setSalaryModalVisible,
        setJobTypeModalVisible: state.setJobTypeModalVisible,
    })));

    const { data: filtersData, isLoading } = useGetJobFilters();
    const { data: filterConfigData, isLoading: isConfigLoading } = useGetJobFilterConfig();

    const { industries, jobTypes, educationOptions, experienceOptions, salaryRanges } = useMemo(() => {
        const defaultData = {
            industries: ['Tất cả'],
            jobTypes: ['Tất cả'],
            educationOptions: [],
            experienceOptions: [],
            salaryRanges: [] as { label: string; min: number; max: number }[]
        };

        if (!filtersData && !filterConfigData) {
            return defaultData;
        }

        const linkItems = Array.isArray((filtersData as any)?.links)
            ? (filtersData as any).links
            : Array.isArray((filtersData as any)?.data?.links)
                ? (filtersData as any).data.links
                : [];

        const configRoot = (filterConfigData as any)?.filters
            ? (filterConfigData as any)
            : (filterConfigData as any)?.data?.filters
                ? (filterConfigData as any).data
                : null;

        const filterMap = configRoot?.filters && typeof configRoot.filters === 'object' ? configRoot.filters : {};
        const jobTypeConfig = filterMap[FILTER_ID_CONTRACT_TYPE.toString()] || filterMap[FILTER_ID_CONTRACT_TYPE] || null;
        const educationConfig = filterMap[FILTER_ID_EDUCATION.toString()] || filterMap[FILTER_ID_EDUCATION] || null;
        const experienceConfig = filterMap[FILTER_ID_EXPERIENCE.toString()] || filterMap[FILTER_ID_EXPERIENCE] || null;
        const salaryConfig = filterMap[FILTER_ID_SALARY.toString()] || filterMap[FILTER_ID_SALARY] || null;

        const normalizeRangeValue = (value?: number) => {
            if (typeof value !== 'number' || Number.isNaN(value)) return undefined;
            if (value >= 1_000_000) return Math.round(value / 1_000_000);
            return Math.round(value);
        };

        const mappedSalaryRanges = Array.isArray(salaryConfig?.ranges)
            ? salaryConfig.ranges
                .map((range: { name?: string; from?: number; to?: number }) => {
                    const min = normalizeRangeValue(range.from);
                    const max = normalizeRangeValue(range.to);
                    if (typeof min !== 'number' || typeof max !== 'number') return null;
                    return {
                        label: range.name || `${min} - ${max}`,
                        min,
                        max,
                    };
                })
                .filter(Boolean)
            : [];

        return {
            industries: ['Tất cả', ...linkItems.map((item: { name?: string }) => item?.name).filter(Boolean)],
            jobTypes: ['Tất cả', ...(jobTypeConfig?.items?.map((item: { name?: string }) => item?.name).filter(Boolean) || [])],
            educationOptions: educationConfig?.items?.map((item: { name?: string }) => item?.name).filter(Boolean) || [],
            experienceOptions: experienceConfig?.items?.map((item: { name?: string }) => item?.name).filter(Boolean) || [],
            salaryRanges: mappedSalaryRanges as { label: string; min: number; max: number }[]
        };
    }, [filtersData, filterConfigData]);

    const toggleEducation = (option: string) => {
        setEducationLevel(
            educationLevel.includes(option)
                ? educationLevel.filter(item => item !== option)
                : [...educationLevel, option]
        );
    };

    const toggleExperience = (option: string) => {
        setExperience(
            experience.includes(option)
                ? experience.filter(item => item !== option)
                : [...experience, option]
        );
    };

    const handleReset = () => {
        resetFilters();
    };

    const handleApply = () => {
        onApply?.({
            industry: selectedIndustry,
            salary: selectedSalary,
            jobType: selectedJobType,
            educationLevel,
            experience
        });
        onClose();
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={false}
            onRequestClose={onClose}
        >
            <SafeModal
                header={(
                    <View className="flex-row items-center justify-between py-4 border-b border-[#e3e3e5]">
                        <View className="w-[24px]" />
                        <Text className="text-[18px] font-bold text-[#212325]">Bộ lọc</Text>
                        <TouchableOpacity onPress={onClose} className="w-[24px]">
                            <Icon name="X" size={24} color="#212325" />
                        </TouchableOpacity>
                    </View>
                )}
                footer={(
                    <View className="flex-row gap-3 py-3 border-t border-[#e3e3e5]">
                        <TouchableOpacity
                            className="flex-1 py-3 rounded-lg border border-[#e3e3e5] items-center"
                            onPress={handleReset}
                        >
                            <Text className="text-[14px] font-semibold text-[#212325]">Đặt lại</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            className="flex-1 py-3 rounded-lg bg-[#084ab9] items-center"
                            onPress={handleApply}
                        >
                            <Text className="text-[14px] font-semibold text-white">Áp dụng</Text>
                        </TouchableOpacity>
                    </View>
                )}
            >
                <ScrollView className="flex-1 px-4 py-4">
                    {isLoading || isConfigLoading ? (
                        <View className="flex-1 items-center justify-center py-20">
                            <ActivityIndicator size="large" color="#084ab9" />
                            <Text className="text-[14px] text-[#64646d] mt-3">Đang tải dữ liệu...</Text>
                        </View>
                    ) : (
                        <>
                            <View className="mb-6">
                                <Text className="text-[16px] font-[600] text-[#121213] mb-3">
                                    Thông tin công việc
                                </Text>

                                <TouchableOpacity
                                    className="flex-row items-center justify-between px-4 py-2 rounded-md border border-[#e3e3e5] mb-4"
                                    onPress={() => setIndustryModalVisible(true)}
                                >
                                    <View className="flex-1">
                                        <Text className="text-[12px] text-[#64646d] mb-1">Ngành nghề</Text>
                                        <Text className="text-[14px] text-[#212325]">
                                            {selectedIndustry && selectedIndustry !== 'Tất cả' ? selectedIndustry : 'Chọn ngành nghề'}
                                        </Text>
                                    </View>
                                    <Icon name="ChevronRight" size={20} color="#64646d" />
                                </TouchableOpacity>

                                <TouchableOpacity
                                    className="flex-row items-center justify-between px-4 py-2 rounded-md border border-[#e3e3e5] mb-4"
                                    onPress={() => setSalaryModalVisible(true)}
                                >
                                    <View className="flex-1">
                                        <Text className="text-[12px] text-[#64646d] mb-1">Lương</Text>
                                        <Text className="text-[14px] text-[#212325]">
                                            {getSalaryDisplay(selectedSalary)}
                                        </Text>
                                    </View>
                                    <Icon name="ChevronRight" size={20} color="#64646d" />
                                </TouchableOpacity>

                                <TouchableOpacity
                                    className="flex-row items-center justify-between px-4 py-2 rounded-md border border-[#e3e3e5] mb-4"
                                    onPress={() => setJobTypeModalVisible(true)}
                                >
                                    <View className="flex-1">
                                        <Text className="text-[12px] text-[#64646d] mb-1">Loại hình công việc</Text>
                                        <Text className="text-[14px] text-[#212325]">
                                            {selectedJobType && selectedJobType !== 'Tất cả' ? selectedJobType : 'Chọn loại hình'}
                                        </Text>
                                    </View>
                                    <Icon name="ChevronRight" size={20} color="#64646d" />
                                </TouchableOpacity>
                            </View>

                            <View className="mb-6">
                                <Text className="text-[16px] font-semibold text-[#212325] mb-3">
                                    Trình độ học vấn
                                </Text>
                                <View className="flex-row flex-wrap gap-2">
                                    {educationOptions.map((option: string, index: number) => (
                                        <TouchableOpacity
                                            key={`${option}-${index}`}
                                            className={`px-4 py-2 rounded-full border ${educationLevel.includes(option)
                                                ? 'bg-[#084ab9] border-[#084ab9]'
                                                : 'bg-white border-[#e3e3e5]'
                                                }`}
                                            onPress={() => toggleEducation(option)}
                                        >
                                            <Text className={`text-[14px] ${educationLevel.includes(option) ? 'text-white' : 'text-[#212325]'
                                                }`}>
                                                {option}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            <View className="mb-6">
                                <Text className="text-[16px] font-semibold text-[#212325] mb-3">
                                    Kinh nghiệm
                                </Text>
                                <View className="flex-row flex-wrap gap-2">
                                    {experienceOptions.map((option: string, index: number) => (
                                        <TouchableOpacity
                                            key={`${option}-${index}`}
                                            className={`px-4 py-2 rounded-full border ${experience.includes(option)
                                                ? 'bg-[#084ab9] border-[#084ab9]'
                                                : 'bg-white border-[#e3e3e5]'
                                                }`}
                                            onPress={() => toggleExperience(option)}
                                        >
                                            <Text className={`text-[14px] ${experience.includes(option) ? 'text-white' : 'text-[#212325]'
                                                }`}>
                                                {option}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        </>
                    )}
                </ScrollView>

                {industryModalVisible ? (
                    <SelectionModal
                        visible={industryModalVisible}
                        onClose={() => setIndustryModalVisible(false)}
                        title="Ngành nghề"
                        items={industries}
                        selectedItem={selectedIndustry}
                        onSelect={setSelectedIndustry}
                        searchPlaceholder="Tìm Ngành nghề"
                    />
                ) : null}

                {salaryModalVisible ? (
                    <SalarySelectionModal
                        visible={salaryModalVisible}
                        onClose={() => setSalaryModalVisible(false)}
                        selectedSalary={selectedSalary}
                        onApply={setSelectedSalary}
                        ranges={salaryRanges}
                    />
                ) : null}

                {jobTypeModalVisible ? (
                    <RadioSelectionModal
                        visible={jobTypeModalVisible}
                        onClose={() => setJobTypeModalVisible(false)}
                        title="Loại hình công việc"
                        items={jobTypes}
                        selectedItem={selectedJobType}
                        onApply={setSelectedJobType}
                    />
                ) : null}
            </SafeModal>
        </Modal>
    );
};
