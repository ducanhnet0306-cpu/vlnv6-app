import React, { useEffect, useMemo } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { Icon } from '../ui/icon';
import { SelectionModal } from './selection-modal';
import { useFilterStore } from '@/store/use-filter-store';
import { useCommonStore } from '@/store/use-comon-store';
import { useGetLocations } from '@/hooks/services/use-location-service';
import { getLocationIdByName } from '@/lib/utils/location';

interface LocationFilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApply?: (location: { province?: string; district?: string }) => void;
}

export const LocationFilterModal: React.FC<LocationFilterModalProps> = ({
  visible,
  onClose,
  onApply
}) => {
  const {
    selectedProvince,
    selectedDistrict,
    setSelectedCityId,
    setSelectedDistrictId,
    availableDistricts,
    setSelectedProvince,
    setSelectedDistrict,
    setAvailableDistricts,
    resetLocation,
  } = useFilterStore();

  const {
    provinceModalVisible,
    districtModalVisible,
    setProvinceModalVisible,
    setDistrictModalVisible,
  } = useCommonStore();

  // Lấy dữ liệu từ hook custom
  const { data: locationsData, isLoading } = useGetLocations();

  // Xử lý dữ liệu để lấy danh sách tỉnh/thành và quận/huyện
  const { provinces, districtsByProvince } = useMemo(() => {
    if (!locationsData) {
      return { provinces: ['Toàn quốc'], districtsByProvince: {} };
    }

    const provincesArray: string[] = [];
    const districtsMap: { [key: string]: string[] } = {};

    // Duyệt qua tất cả location để phân loại lấy tỉnh
    Object.values(locationsData).forEach((location) => {
      if (location.parent === 0) {
        // Đây là tỉnh/thành
        provincesArray.push(location.name);

        // lấy danh sách quận/huyện thuộc tỉnh/thành này
        if (location.childs && location.childs.length > 0) {
          const districts = location.childs
            .map((childId) => locationsData[childId.toString()]?.name)
            .filter((name): name is string => !!name);
          districtsMap[location.name] = districts;
        } else {
          districtsMap[location.name] = [];
        }
      }
    });

    // Đảm bảo "Toàn quốc" luôn ở đầu và không bị duplicate
    const filteredProvinces = provincesArray.filter(p => p !== 'Toàn quốc');
    return {
      provinces: ['Toàn quốc', ...filteredProvinces],
      districtsByProvince: districtsMap
    };
  }, [locationsData]);


  // Cập nhật danh sách quận/huyện khi tỉnh/thành thay đổi
  useEffect(() => {
    if (selectedProvince && selectedProvince !== 'Toàn quốc') {
      const districts = districtsByProvince[selectedProvince] || [];
      setAvailableDistricts(districts);
    } else {
      setAvailableDistricts([]);
    }
  }, [selectedProvince, setAvailableDistricts]);

  const handleProvinceSelect = (province: string) => {
    setSelectedProvince(province);
    // Luôn reset quận/huyện về mặc định khi đổi tỉnh/thành
    setSelectedDistrict(null);
    setSelectedDistrictId(null);
    setSelectedCityId(province !== 'Toàn quốc' ? getLocationIdByName(province) : null);
  };

  const handleReset = () => {
    resetLocation();
  };

  const handleApply = () => {
    onApply?.({
      province: selectedProvince !== 'Toàn quốc' ? selectedProvince : undefined,
      district: selectedDistrict || undefined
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
          <View className="flex-1" />
          <Text className="flex-1 text-center text-[18px] font-bold text-[#212325]">Địa điểm</Text>
          <TouchableOpacity onPress={onClose} className="flex-1 items-end">
            <Icon name="X" size={24} color="#212325" />
          </TouchableOpacity>
        </View>

        {/* Nội dung */}
        <View className="flex-1 px-4 py-4 gap-1">
          <Text className="text-[14px] font-semibold text-black mb-3">
            Chọn địa điểm
          </Text>

          {isLoading ? (
            // Loading state
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator size="large" color="#084ab9" />
              <Text className="text-[14px] text-[#64646d] mt-3">Đang tải dữ liệu...</Text>
            </View>
          ) : (
            <>
              {/* Chọn tỉnh/thành */}
              <TouchableOpacity
                className="flex-row items-center justify-between py-3 mb-3 border border-[#e3e3e5]"
                onPress={() => setProvinceModalVisible(true)}
              >
                <View className="flex-1 ml-3">
                  <Text className="text-[14px] text-[#212325]">{selectedProvince || 'Tỉnh/Thành'}</Text>
                </View>
                <Icon name="ChevronRight" size={20} color="#64646d" />
              </TouchableOpacity>

              {/* Chọn quận/huyện */}
              <TouchableOpacity
                className={`flex-row items-center justify-between py-3 border ${selectedProvince === 'Toàn quốc' || !selectedProvince ? 'border-[#e3e3e5] bg-[#f5f5f5]' : 'border-[#e3e3e5]'
                  }`}
                onPress={() => {
                  if (selectedProvince && selectedProvince !== 'Toàn quốc') {
                    setDistrictModalVisible(true);
                  }
                }}
                disabled={selectedProvince === 'Toàn quốc' || !selectedProvince}
              >
                <View className="flex-1 ml-3">
                  <Text className={`text-[14px] ${selectedProvince === 'Toàn quốc' || !selectedProvince ? 'text-[#c4c4c4]' : 'text-[#212325]'
                    }`}>
                    {selectedDistrict || 'Quận/Huyện'}
                  </Text>
                </View>
                <Icon name="ChevronRight" size={20} color={selectedProvince === 'Toàn quốc' || !selectedProvince ? '#c4c4c4' : '#64646d'} />
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Chân trang - chỉ hiển thị khi chọn tỉnh/thành */}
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

        <SelectionModal
          visible={provinceModalVisible}
          onClose={() => setProvinceModalVisible(false)}
          title="Chọn tỉnh thành"
          items={provinces}
          selectedItem={selectedProvince}
          onSelect={handleProvinceSelect}
          searchPlaceholder="Tìm Tỉnh/Thành"
        />

        <SelectionModal
          visible={districtModalVisible}
          onClose={() => setDistrictModalVisible(false)}
          title="Chọn quận huyện"
          items={selectedProvince && selectedProvince !== 'Toàn quốc' ? (districtsByProvince[selectedProvince] || []) : []}
          selectedItem={selectedDistrict}
          onSelect={(district) => {
            setSelectedDistrict(district);
            setSelectedDistrictId(getLocationIdByName(district));
          }}
          searchPlaceholder="Tìm Quận/Huyện"
        />
      </View>
    </Modal >
  );
};
