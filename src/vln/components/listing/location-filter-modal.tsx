import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, Modal, ActivityIndicator } from 'react-native';
import { SafeModal } from '@/components/ui/safe-modal';
import { Icon } from '../ui/icon';
import { SelectionModal } from './selection-modal';
import { useFilterStore } from '@/store/use-filter-store';
import { useGetLocations } from '@/hooks/services/use-location-service';
import { getLocationIdByName } from '@/lib/utils/location';
import { useShallow } from 'zustand/react/shallow';

interface LocationFilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApply?: (location: { provinceName?: string; provinceId?: number | null; districtName?: string | null; districtId?: number | null }) => void;
}

export const LocationFilterModal: React.FC<LocationFilterModalProps> = ({
  visible,
  onClose,
  onApply
}) => {
  const {
    location,
    setLocationSelection,
    resetLocation,
  } = useFilterStore(useShallow((state) => ({
    location: state.location,
    setLocationSelection: state.setLocationSelection,
    resetLocation: state.resetLocation,
  })));

  // availableDistricts là UI state cục bộ của modal này, không cần đưa vào global store.
  const [availableDistricts, setAvailableDistricts] = useState<string[]>([]);

  const [provinceModalVisible, setProvinceModalVisible] = useState(false);
  const [districtModalVisible, setDistrictModalVisible] = useState(false);

  // Lấy dữ liệu từ hook custom
  const { data: locationsById, isLoading } = useGetLocations();

  // Xử lý dữ liệu để lấy danh sách tỉnh/thành và quận/huyện
  const { provinces, districtsByProvince } = useMemo(() => {
    if (!locationsById) {
      return { provinces: ['Toàn quốc'], districtsByProvince: {} };
    }

    const provinceNames: string[] = [];
    const districtNamesByProvince: { [key: string]: string[] } = {};

    // Duyệt qua tất cả location để phân loại lấy tỉnh
    Object.values(locationsById).forEach((location) => {
      if (location.parent === 0) {
        // Đây là tỉnh/thành
        provinceNames.push(location.name);

        // lấy danh sách quận/huyện thuộc tỉnh/thành này
        if (location.childs && location.childs.length > 0) {
          const districts = location.childs
            .map((childId) => locationsById[childId.toString()]?.name)
            .filter((name): name is string => !!name);
          districtNamesByProvince[location.name] = districts;
        } else {
          districtNamesByProvince[location.name] = [];
        }
      }
    });

    // Đảm bảo "Toàn quốc" luôn ở đầu và không bị duplicate
    const filteredProvinces = provinceNames.filter(p => p !== 'Toàn quốc');
    return {
      provinces: ['Toàn quốc', ...filteredProvinces],
      districtsByProvince: districtNamesByProvince
    };
  }, [locationsById]);


  // Cập nhật danh sách quận/huyện khi tỉnh/thành thay đổi
  const selectedProvinceName = location?.province?.name || 'Toàn quốc';
  const selectedDistrictName = location?.district?.name || null;
  const selectedProvinceId = location?.province?.id ?? null;

  useEffect(() => {
    if (selectedProvinceName && selectedProvinceName !== 'Toàn quốc') {
      const districts = districtsByProvince[selectedProvinceName] || [];
      setAvailableDistricts(districts);
    } else {
      setAvailableDistricts([]);
    }
  }, [selectedProvinceName, setAvailableDistricts]);

  const handleProvinceSelect = useCallback((province: string) => {
    const provinceId = province !== 'Toàn quốc' ? getLocationIdByName(province, locationsById) : null;
    setLocationSelection({
      provinceName: province,
      provinceId,
      districtName: null,
      districtId: null,
    });
  }, [locationsById, setLocationSelection]);

  const handleReset = useCallback(() => {
    resetLocation();
  }, [resetLocation]);

  const handleApply = useCallback(() => {
    onApply?.({
      provinceName: selectedProvinceName !== 'Toàn quốc' ? selectedProvinceName : undefined,
      provinceId: selectedProvinceName !== 'Toàn quốc' ? selectedProvinceId : null,
      districtName: selectedDistrictName || null,
      districtId: location?.district?.id ?? null,
    });
    onClose();
  }, [onApply, onClose, selectedProvinceName, selectedProvinceId, selectedDistrictName, location?.district?.id]);

  const closeProvinceModal = useCallback(() => setProvinceModalVisible(false), []);
  const closeDistrictModal = useCallback(() => setDistrictModalVisible(false), []);

  const handleDistrictSelect = useCallback((district: string) => {
    const districtId = getLocationIdByName(district, locationsById);
    setLocationSelection({
      provinceName: selectedProvinceName,
      provinceId: selectedProvinceId,
      districtName: district,
      districtId,
    });
  }, [locationsById, setLocationSelection, selectedProvinceName, selectedProvinceId]);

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
            <View className="flex-1" />
            <Text className="flex-1 text-center text-lg font-bold text-text-main">Địa điểm</Text>
            <TouchableOpacity onPress={onClose} className="flex-1 items-end">
              <Icon name="X" size={24} color="#212325" />
            </TouchableOpacity>
          </View>
        )}
        footer={(
          <View className="flex-row gap-3 py-3 border-t border-background-border">
            <TouchableOpacity
              className="flex-1 py-3 rounded-lg border border-background-border items-center"
              onPress={handleReset}
            >
              <Text className="text-[14px] font-semibold text-text-main">Đặt lại</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 py-3 rounded-lg bg-primary items-center"
              onPress={handleApply}
            >
              <Text className="text-[14px] font-semibold text-white">Áp dụng</Text>
            </TouchableOpacity>
          </View>
        )}
      >
        {/* Nội dung */}
        <View className="flex-1 px-4 py-4 gap-1">
          <Text className="text-[14px] font-semibold text-black mb-3">
            Chọn địa điểm
          </Text>

          {isLoading ? (
            // Trạng thái tải.
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator size="large" color="#084ab9" />
              <Text className="text-[14px] text-[#64646d] mt-3">Đang tải dữ liệu...</Text>
            </View>
          ) : (
            <>
              {/* Chọn tỉnh/thành */}
              <TouchableOpacity
                className="flex-row items-center justify-between py-3 mb-3 border border-background-border"
                onPress={() => setProvinceModalVisible(true)}
              >
                <View className="flex-1 ml-3">
                  <Text className="text-sm text-text-main">{selectedProvinceName || 'Tỉnh/Thành'}</Text>
                </View>
                <Icon name="ChevronRight" size={20} color="#64646d" />
              </TouchableOpacity>

              {/* Chọn quận/huyện */}
              <TouchableOpacity
                className={`flex-row items-center justify-between py-3 border ${selectedProvinceName === 'Toàn quốc' || !selectedProvinceName ? 'border-background-border bg-[#f5f5f5]' : 'border-background-border'
                  }`}
                onPress={() => {
                  if (selectedProvinceName && selectedProvinceName !== 'Toàn quốc') {
                    setDistrictModalVisible(true);
                  }
                }}
                disabled={selectedProvinceName === 'Toàn quốc' || !selectedProvinceName}
              >
                <View className="flex-1 ml-3">
                  <Text className={`text-sm ${selectedProvinceName === 'Toàn quốc' || !selectedProvinceName ? 'text-[#c4c4c4]' : 'text-text-main'
                    }`}>
                    {selectedDistrictName || 'Quận/Huyện'}
                  </Text>
                </View>
                <Icon name="ChevronRight" size={20} color={selectedProvinceName === 'Toàn quốc' || !selectedProvinceName ? '#c4c4c4' : '#64646d'} />
              </TouchableOpacity>
            </>
          )}
        </View>

        <SelectionModal
          visible={provinceModalVisible}
          onClose={closeProvinceModal}
          title="Chọn tỉnh thành"
          items={provinces}
          selectedItem={selectedProvinceName}
          onSelect={handleProvinceSelect}
          searchPlaceholder="Tìm Tỉnh/Thành"
        />

        <SelectionModal
          visible={districtModalVisible}
          onClose={closeDistrictModal}
          title="Chọn quận huyện"
          items={selectedProvinceName && selectedProvinceName !== 'Toàn quốc' ? (districtsByProvince[selectedProvinceName] || []) : []}
          selectedItem={selectedDistrictName}
          onSelect={handleDistrictSelect}
          searchPlaceholder="Tìm Quận/Huyện"
        />
      </SafeModal>
    </Modal>
  );
};
