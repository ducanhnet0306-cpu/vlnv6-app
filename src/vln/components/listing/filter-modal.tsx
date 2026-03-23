import { SafeModal } from '@/components/ui/safe-modal';
import { useFilterOptions } from '@/hooks/use-filter-options';
import { getSalaryDisplay } from '@/lib/utils/salary-format';
import { useFilterStore } from '@/store/use-filter-store';
import { FilterModalProps } from '@/types/filter-modal';
import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { Icon } from '../ui/icon';
import { RadioSelectionModal } from './radio-selection-modal';
import { SalarySelectionModal } from './salary-selection-modal';
import { SelectionModal } from './selection-modal';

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

    const [activeModal, setActiveModal] = useState<'industry' | 'salary' | 'jobType' | null>(null);

    const { industries, jobTypes, educationOptions, experienceOptions, salaryRanges, isLoading } = useFilterOptions();

    const toggleEducation = useCallback((option: string) => {
        setEducationLevel(prev =>
            prev.includes(option) ? [] : [option]
        );
    }, [setEducationLevel]);

    const toggleExperience = useCallback((option: string) => {
        setExperience(prev =>
            prev.includes(option) ? [] : [option]
        );
    }, [setExperience]);

    const handleApply = useCallback(() => {
        onApply?.({
            industry: selectedIndustry,
            salary: selectedSalary,
            jobType: selectedJobType,
            educationLevel,
            experience
        });
        onClose();
    }, [onApply, onClose, selectedIndustry, selectedSalary, selectedJobType, educationLevel, experience]);

    const currentFilterCount = useMemo(() => {
        let count = 0;
        if (selectedIndustry && selectedIndustry !== 'Tất cả') count += 1;
        if (selectedSalary && selectedSalary !== 'Tất cả') count += 1;
        if (selectedJobType && selectedJobType !== 'Tất cả') count += 1;
        if (educationLevel && educationLevel.length > 0) count += educationLevel.length;
        if (experience && experience.length > 0) count += experience.length;
        return count;
    }, [selectedIndustry, selectedSalary, selectedJobType, educationLevel, experience]);

    const openIndustry = useCallback(() => setActiveModal('industry'), [setActiveModal]);
    const openSalary = useCallback(() => setActiveModal('salary'), [setActiveModal]);
    const openJobType = useCallback(() => setActiveModal('jobType'), [setActiveModal]);
    const closeModal = useCallback(() => setActiveModal(null), [setActiveModal]);
    const handleSelectIndustry = useCallback((val: string) => { setSelectedIndustry(val); setActiveModal(null); }, [setSelectedIndustry]);
    const handleApplySalary = useCallback((val: string) => { setSelectedSalary(val); setActiveModal(null); }, [setSelectedSalary]);
    const handleApplyJobType = useCallback((val: string | null) => { setSelectedJobType(val); setActiveModal(null); }, [setSelectedJobType]);

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={false}
            onRequestClose={onClose}
        >
            <SafeModal
                header={(
                    <View className="flex-row items-center justify-between py-4 border-b border-background-border">
                        <View className="w-[24px]" />
                        <Text className="text-lg font-bold text-text-main">Bộ lọc</Text>
                        <TouchableOpacity onPress={onClose} className="w-[24px]">
                            <Icon name="X" size={24} color="#212325" />
                        </TouchableOpacity>
                    </View>
                )}
                footer={(
                    <View className="flex-row gap-3 py-3 border-t border-[#e3e3e5]">
                        <TouchableOpacity
                            className="flex-1 py-3 rounded-lg border border-background-border items-center"
                            onPress={resetFilters}
                        >
                            <Text className="text-sm font-semibold text-text-main">Đặt lại</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            className="flex-1 py-3 rounded-lg bg-primary items-center"
                            onPress={handleApply}
                        >
                            <Text className="text-sm font-semibold text-white">Áp dụng {currentFilterCount > 0 && `(${currentFilterCount})`}</Text>
                        </TouchableOpacity>
                    </View>
                )}
            >
                <ScrollView className="flex-1 px-4 py-4">
                    {isLoading ? (
                        <View className="flex-1 items-center justify-center py-20">
                            <ActivityIndicator size="large" color="#084ab9" />
                            <Text className="text-sm text-text-muted mt-3">Đang tải dữ liệu...</Text>
                        </View>
                    ) : (
                        <>
                            <View className="mb-6">
                                <Text className="text-base font-semibold text-[#121213] mb-3">
                                    Thông tin công việc
                                </Text>

                                <TouchableOpacity
                                    className="flex-row items-center justify-between px-4 py-2 rounded-md border border-background-border mb-4"
                                    onPress={openIndustry}
                                >
                                    <View className="flex-1">
                                        <Text className="text-xs text-text-muted mb-1">Ngành nghề</Text>
                                        <Text className="text-sm text-text-main">
                                            {selectedIndustry && selectedIndustry !== 'Tất cả' ? selectedIndustry : 'Chọn ngành nghề'}
                                        </Text>
                                    </View>
                                    <Icon name="ChevronRight" size={20} color="#64646d" />
                                </TouchableOpacity>

                                <TouchableOpacity
                                    className="flex-row items-center justify-between px-4 py-2 rounded-md border border-background-border mb-4"
                                    onPress={openSalary}
                                >
                                    <View className="flex-1">
                                        <Text className="text-xs text-text-muted mb-1">Lương</Text>
                                        <Text className="text-sm text-text-main">
                                            {getSalaryDisplay(selectedSalary)}
                                        </Text>
                                    </View>
                                    <Icon name="ChevronRight" size={20} color="#64646d" />
                                </TouchableOpacity>

                                <TouchableOpacity
                                    className="flex-row items-center justify-between px-4 py-2 rounded-md border border-background-border mb-4"
                                    onPress={openJobType}
                                >
                                    <View className="flex-1">
                                        <Text className="text-xs text-text-muted mb-1">Loại hình công việc</Text>
                                        <Text className="text-sm text-text-main">
                                            {selectedJobType && selectedJobType !== 'Tất cả' ? selectedJobType : 'Chọn loại hình'}
                                        </Text>
                                    </View>
                                    <Icon name="ChevronRight" size={20} color="#64646d" />
                                </TouchableOpacity>
                            </View>

                            <View className="mb-6">
                                <Text className="text-base font-semibold text-[#212325] mb-3">
                                    Trình độ học vấn
                                </Text>
                                <View className="flex-row flex-wrap gap-2">
                                    {educationOptions.map((option: string, index: number) => (
                                        <TouchableOpacity
                                            key={`${option}-${index}`}
                                            className={`px-4 py-2 rounded-full border ${educationLevel.includes(option)
                                                ? 'bg-[#084ab9] border-[#084ab9]'
                                                : 'bg-white border-background-border'
                                                }`}
                                            onPress={() => toggleEducation(option)}
                                        >
                                            <Text className={`text-sm ${educationLevel.includes(option) ? 'text-white' : 'text-text-main'
                                                }`}>
                                                {option}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            <View className="mb-6">
                                <Text className="text-base font-semibold text-[#212325] mb-3">
                                    Kinh nghiệm
                                </Text>
                                <View className="flex-row flex-wrap gap-2">
                                    {experienceOptions.map((option: string, index: number) => (
                                        <TouchableOpacity
                                            key={`${option}-${index}`}
                                            className={`px-4 py-2 rounded-full border ${experience.includes(option)
                                                ? 'bg-[#084ab9] border-[#084ab9]'
                                                : 'bg-white border-background-border'
                                                }`}
                                            onPress={() => toggleExperience(option)}
                                        >
                                            <Text className={`text-sm ${experience.includes(option) ? 'text-white' : 'text-text-main'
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

                {activeModal === 'industry' ? (
                    <SelectionModal
                        visible
                        onClose={closeModal}
                        title="Ngành nghề"
                        items={industries}
                        selectedItem={selectedIndustry}
                        onSelect={handleSelectIndustry}
                        searchPlaceholder="Tìm Ngành nghề"
                    />
                ) : null}

                {activeModal === 'salary' ? (
                    <SalarySelectionModal
                        visible
                        onClose={closeModal}
                        selectedSalary={selectedSalary}
                        onApply={handleApplySalary}
                        ranges={salaryRanges}
                    />
                ) : null}

                {activeModal === 'jobType' ? (
                    <RadioSelectionModal
                        visible
                        onClose={closeModal}
                        title="Loại hình công việc"
                        items={jobTypes}
                        selectedItem={selectedJobType}
                        onApply={handleApplyJobType}
                    />
                ) : null}
            </SafeModal>
        </Modal>
    );
};
