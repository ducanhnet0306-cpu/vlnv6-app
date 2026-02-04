import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, Pressable } from 'react-native';
import { Icon } from '../ui/icon';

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
  // Mock data cho các filter sections
  const [educationLevel, setEducationLevel] = useState<string[]>([]);
  const [experience, setExperience] = useState<string[]>([]);

  const educationOptions = [
    'Trung học', 'Trung cấp/Nghề', 'Cao đẳng',
    'Đại học', 'Sau đại học', 'Khác'
  ];

  const experienceOptions = [
    '< 1 năm', '1-2 năm', '2-3 năm', '3-5 năm',
    'Trên 5 năm', 'Không yêu cầu'
  ];

  const toggleEducation = (option: string) => {
    setEducationLevel(prev => 
      prev.includes(option) 
        ? prev.filter(item => item !== option)
        : [...prev, option]
    );
  };

  const toggleExperience = (option: string) => {
    setExperience(prev => 
      prev.includes(option) 
        ? prev.filter(item => item !== option)
        : [...prev, option]
    );
  };

  const handleReset = () => {
    setEducationLevel([]);
    setExperience([]);
  };

  const handleApply = () => {
    onApply?.({ educationLevel, experience });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50">
        <Pressable className="flex-1" onPress={onClose} />
        
        {/* Modal Content */}
        <View className="bg-white rounded-t-[16px] max-h-[80%]">
          {/* Header */}
          <View className="flex-row items-center justify-between px-4 py-4 border-b border-[#e3e3e5]">
            <Text className="text-[18px] font-bold text-[#212325]">Bộ lọc</Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="X" size={24} color="#212325" />
            </TouchableOpacity>
          </View>

          {/* Scrollable Content */}
          <ScrollView className="flex-1 px-4 py-4">
            {/* Thông tin công việc Section */}
            <View className="mb-6">
              <Text className="text-[16px] font-semibold text-[#212325] mb-3">
                Thông tin công việc
              </Text>
              
              {/* Ngành nghề */}
              <TouchableOpacity className="flex-row items-center justify-between py-3 border-b border-[#e3e3e5]">
                <Text className="text-[14px] text-[#212325]">Ngành nghề</Text>
                <Icon name="ChevronRight" size={20} color="#64646d" />
              </TouchableOpacity>

              {/* Lương */}
              <TouchableOpacity className="flex-row items-center justify-between py-3 border-b border-[#e3e3e5]">
                <Text className="text-[14px] text-[#212325]">Lương</Text>
                <Icon name="ChevronRight" size={20} color="#64646d" />
              </TouchableOpacity>

              {/* Loại hình công việc */}
              <TouchableOpacity className="flex-row items-center justify-between py-3 border-b border-[#e3e3e5]">
                <Text className="text-[14px] text-[#212325]">Loại hình công việc</Text>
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
                    className={`px-4 py-2 rounded-full border ${
                      educationLevel.includes(option)
                        ? 'bg-[#084ab9] border-[#084ab9]'
                        : 'bg-white border-[#e3e3e5]'
                    }`}
                    onPress={() => toggleEducation(option)}
                  >
                    <Text className={`text-[14px] ${
                      educationLevel.includes(option) ? 'text-white' : 'text-[#212325]'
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
                    className={`px-4 py-2 rounded-full border ${
                      experience.includes(option)
                        ? 'bg-[#084ab9] border-[#084ab9]'
                        : 'bg-white border-[#e3e3e5]'
                    }`}
                    onPress={() => toggleExperience(option)}
                  >
                    <Text className={`text-[14px] ${
                      experience.includes(option) ? 'text-white' : 'text-[#212325]'
                    }`}>
                      {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          {/* Footer Buttons */}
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
        </View>
      </View>
    </Modal>
  );
};
