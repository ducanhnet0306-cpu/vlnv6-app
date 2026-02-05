import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { Icon } from '../ui/icon';
import { SelectionModal } from './selection-modal';
import { RadioSelectionModal } from './radio-selection-modal';
import { SalarySelectionModal } from './salary-selection-modal';
import { useFilterStore } from '@/store/use-filter-store';
import { useCommonStore } from '@/store/use-comon-store';
import { getSalaryDisplay } from '@/lib/utils/salary-format';
import { useGetJobFilters } from '@/hooks/services/use-job-service';

interface FilterOption {
  id: string;
  label: string;
  selected?: boolean;
}

interface FilterSection {
  title: string;
  options: FilterOption[];
  type: 'single' | 'multiple' | 'chips';
}

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApply?: (filters: any) => void;
}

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
  } = useFilterStore();

  const {
    industryModalVisible,
    salaryModalVisible,
    jobTypeModalVisible,
    setIndustryModalVisible,
    setSalaryModalVisible,
    setJobTypeModalVisible,
  } = useCommonStore();

  // Lấy dữ liệu filter từ API
  const { data: filtersData, isLoading } = useGetJobFilters();

  // Transform dữ liệu từ API
  const { industries, jobTypes, educationOptions, experienceOptions } = useMemo(() => {
    if (!filtersData) {
      return {
        industries: ['Tất cả'],
        jobTypes: ['Tất cả'],
        educationOptions: [],
        experienceOptions: []
      };
    }

    return {
      industries: ['Tất cả', ...(filtersData.industries?.map(item => item.name) || [])],
      jobTypes: ['Tất cả', ...(filtersData.jobTypes?.map(item => item.name) || [])],
      educationOptions: filtersData.educationLevels?.map(item => item.name) || [],
      experienceOptions: filtersData.experiences?.map(item => item.name) || []
    };
  }, [filtersData]);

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
      <View className="flex-1 bg-white">
        {/* Tiêu đề */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-[#e3e3e5]">
          <View className="w-[24px]" />
          <Text className="text-[18px] font-bold text-[#212325]">Bộ lọc</Text>
          <TouchableOpacity onPress={onClose} className="w-[24px]">
            <Icon name="X" size={24} color="#212325" />
          </TouchableOpacity>
        </View>

        {/* Nội dung cuộn */}
        <ScrollView className="flex-1 px-4 py-4">
          {isLoading ? (
            // Loading state
            <View className="flex-1 items-center justify-center py-20">
              <ActivityIndicator size="large" color="#084ab9" />
              <Text className="text-[14px] text-[#64646d] mt-3">Đang tải dữ liệu...</Text>
            </View>
          ) : (
            <>
          {/* Mục thông tin công việc */}
          <View className="mb-6">
            <Text className="text-[16px] font-[600] text-[#121213] mb-3">
              Thông tin công việc
            </Text>

            {/* Ngành nghề */}
            <TouchableOpacity
              className="flex-row items-center justify-between px-4 py-2 rounded-md border border-[#e3e3e5] mb-4"
              onPress={() => setIndustryModalVisible(true)}
            >
              <View className="flex-1">
                <Text className="text-[12px] text-[#64646d] mb-1">Ngành nghề</Text>
                <Text className={`text-[14px] ${selectedIndustry && selectedIndustry !== 'Tất cả' ? 'text-[#212325]' : 'text-[#212325]'}`}>
                  {selectedIndustry && selectedIndustry !== 'Tất cả' ? selectedIndustry : 'Chọn ngành nghề'}
                </Text>
              </View>
              <Icon name="ChevronRight" size={20} color="#64646d" />
            </TouchableOpacity>

            {/* Lương */}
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

            {/* Loại hình công việc */}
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

          {/* Trình độ học vấn */}
          <View className="mb-6">
            <Text className="text-[16px] font-semibold text-[#212325] mb-3">
              Trình độ học vấn
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {educationOptions.map((option) => (
                <TouchableOpacity
                  key={option}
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

          {/* Kinh nghiệm */}
          <View className="mb-6">
            <Text className="text-[16px] font-semibold text-[#212325] mb-3">
              Kinh nghiệm
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {experienceOptions.map((option) => (
                <TouchableOpacity
                  key={option}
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

        {/* Nút chân trang */}
        <View className="flex-row gap-3 px-4 py-3 border-t border-[#e3e3e5]">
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

        {/* Các hộp chọn */}
        <SelectionModal
          visible={industryModalVisible}
          onClose={() => setIndustryModalVisible(false)}
          title="Ngành nghề"
          items={industries}
          selectedItem={selectedIndustry}
          onSelect={setSelectedIndustry}
          searchPlaceholder="Tìm Ngành nghề"
        />

        <SalarySelectionModal
          visible={salaryModalVisible}
          onClose={() => setSalaryModalVisible(false)}
          selectedSalary={selectedSalary}
          onApply={setSelectedSalary}
        />

        <RadioSelectionModal
          visible={jobTypeModalVisible}
          onClose={() => setJobTypeModalVisible(false)}
          title="Loại hình công việc"
          items={jobTypes}
          selectedItem={selectedJobType}
          onApply={setSelectedJobType}
        />
      </View>
    </Modal >
  );
};
