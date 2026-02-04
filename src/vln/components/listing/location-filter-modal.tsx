import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, Pressable } from 'react-native';
import { Icon } from '../ui/icon';

interface LocationFilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApply?: (location: { province?: string; district?: string }) => void;
}

// Mock data
const provinces = [
  'Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Cần Thơ', 'Hải Phòng',
  'Bình Dương', 'Đồng Nai', 'Bà Rịa - Vũng Tàu', 'Khánh Hòa',
  'Lâm Đồng', 'Thừa Thiên Huế', 'Quảng Nam', 'Kiên Giang'
];

const districtsByProvince: { [key: string]: string[] } = {
  'Hồ Chí Minh': [
    'Quận 1', 'Quận 2', 'Quận 3', 'Quận 4', 'Quận 5',
    'Quận 6', 'Quận 7', 'Quận 8', 'Quận 9', 'Quận 10',
    'Quận 11', 'Quận 12', 'Thủ Đức', 'Bình Thạnh', 'Gò Vấp',
    'Phú Nhuận', 'Tân Bình', 'Tân Phú', 'Bình Tân'
  ],
  'Hà Nội': [
    'Ba Đình', 'Hoàn Kiếm', 'Tây Hồ', 'Long Biên', 'Cầu Giấy',
    'Đống Đa', 'Hai Bà Trưng', 'Hoàng Mai', 'Thanh Xuân'
  ]
};

export const LocationFilterModal: React.FC<LocationFilterModalProps> = ({ 
  visible, 
  onClose, 
  onApply 
}) => {
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [showDistricts, setShowDistricts] = useState(false);

  const handleProvinceSelect = (province: string) => {
    setSelectedProvince(province);
    setSelectedDistrict(null);
    if (districtsByProvince[province]) {
      setShowDistricts(true);
    } else {
      // If no districts available, close immediately
      handleApply(province, undefined);
    }
  };

  const handleDistrictSelect = (district: string) => {
    setSelectedDistrict(district);
  };

  const handleReset = () => {
    setSelectedProvince(null);
    setSelectedDistrict(null);
    setShowDistricts(false);
  };

  const handleApply = (province?: string, district?: string) => {
    onApply?.({ 
      province: province || selectedProvince || undefined, 
      district: district || selectedDistrict || undefined 
    });
    onClose();
    handleReset();
  };

  const handleBack = () => {
    if (showDistricts) {
      setShowDistricts(false);
      setSelectedDistrict(null);
    }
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
            <View className="flex-row items-center gap-2">
              {showDistricts && (
                <TouchableOpacity onPress={handleBack}>
                  <Icon name="ChevronLeft" size={24} color="#212325" />
                </TouchableOpacity>
              )}
              <Text className="text-[18px] font-bold text-[#212325]">
                {showDistricts ? 'Quận/Huyện' : 'Địa điểm'}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <Icon name="X" size={24} color="#212325" />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <View className="flex-1">
            {!showDistricts ? (
              /* Province Selection */
              <View className="flex-1 px-4 py-2">
                <Text className="text-[14px] font-semibold text-[#64646d] mb-2">
                  Chọn địa điểm
                </Text>
                <ScrollView className="flex-1">
                  {/* Tỉnh/Thành */}
                  <TouchableOpacity 
                    className="flex-row items-center justify-between py-3 border-b border-[#e3e3e5]"
                    onPress={() => {
                      setSelectedProvince('Toàn quốc');
                      handleApply('Toàn quốc', undefined);
                    }}
                  >
                    <Text className="text-[14px] text-[#212325]">Toàn quốc</Text>
                    <Icon name="ChevronRight" size={20} color="#64646d" />
                  </TouchableOpacity>

                  {provinces.map((province) => (
                    <TouchableOpacity
                      key={province}
                      className="flex-row items-center justify-between py-3 border-b border-[#e3e3e5]"
                      onPress={() => handleProvinceSelect(province)}
                    >
                      <Text className={`text-[14px] ${
                        selectedProvince === province ? 'text-[#084ab9] font-semibold' : 'text-[#212325]'
                      }`}>
                        {province}
                      </Text>
                      <Icon name="ChevronRight" size={20} color="#64646d" />
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            ) : (
              /* District Selection */
              <View className="flex-1 px-4 py-2">
                <Text className="text-[14px] font-semibold text-[#64646d] mb-2">
                  {selectedProvince}
                </Text>
                <ScrollView className="flex-1">
                  <TouchableOpacity 
                    className="py-3 border-b border-[#e3e3e5]"
                    onPress={() => handleApply(selectedProvince!, undefined)}
                  >
                    <Text className="text-[14px] text-[#212325]">
                      Tất cả {selectedProvince}
                    </Text>
                  </TouchableOpacity>
                  {selectedProvince && districtsByProvince[selectedProvince]?.map((district) => (
                    <TouchableOpacity
                      key={district}
                      className="py-3 border-b border-[#e3e3e5]"
                      onPress={() => {
                        handleDistrictSelect(district);
                        handleApply(selectedProvince!, district);
                      }}
                    >
                      <Text className={`text-[14px] ${
                        selectedDistrict === district ? 'text-[#084ab9] font-semibold' : 'text-[#212325]'
                      }`}>
                        {district}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>

          {/* Footer - Only show when selecting province */}
          {!showDistricts && (
            <View className="flex-row gap-3 px-4 py-3 border-t border-[#e3e3e5]">
              <TouchableOpacity
                className="flex-1 py-3 rounded-lg border border-[#e3e3e5] items-center"
                onPress={handleReset}
              >
                <Text className="text-[14px] font-semibold text-[#212325]">Đặt lại</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 py-3 rounded-lg bg-[#084ab9] items-center"
                onPress={() => handleApply()}
                disabled={!selectedProvince}
              >
                <Text className="text-[14px] font-semibold text-white">Áp dụng</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};
