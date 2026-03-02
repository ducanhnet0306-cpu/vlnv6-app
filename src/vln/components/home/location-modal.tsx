import React from 'react';
import { FlatList, Modal, TouchableOpacity } from 'react-native';
import { View, Text } from '@/components/ui/themed';
import { Icon } from '@/components/ui/icon';
import colors from '@/constants/colors';
import { CityDto } from '@/types/location-dto';

interface LocationModalProps {
  visible: boolean;
  onClose: () => void;
  showDistricts: boolean;
  activeDistricts: CityDto[];
  cityOptions: CityDto[];
  selectedCity: CityDto | null;
  selectedDistrict: CityDto | null;
  activeCity: CityDto | null;
  isLoading: boolean;
  error: Error | null;
  onSelectCity: (city: CityDto) => void;
  onSelectDistrict: (district: CityDto) => void;
  onSelectAllDistricts: () => void;
  onSelectNational: () => void;
  onBackToCities: () => void;
}

export const LocationModal: React.FC<LocationModalProps> = ({
  visible,
  onClose,
  showDistricts,
  activeDistricts,
  cityOptions,
  selectedCity,
  selectedDistrict,
  activeCity,
  isLoading,
  error,
  onSelectCity,
  onSelectDistrict,
  onSelectAllDistricts,
  onSelectNational,
  onBackToCities,
}) => {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-black/40 justify-end">
        <View className="bg-white rounded-t-2xl px-4 pt-4 pb-6 max-h-[70%]">
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center gap-1">
              {showDistricts ? (
                <TouchableOpacity className="pr-1 py-1" onPress={onBackToCities}>
                  <Icon name="ChevronLeft" size={18} color={colors.cement} />
                </TouchableOpacity>
              ) : null}
              <Text className="text-base font-bold text-text-dark">{showDistricts ? 'Chọn khu vực' : 'Chọn tỉnh/thành'}</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <Icon name="X" size={18} color={colors.cement} />
            </TouchableOpacity>
          </View>
          <View className="border border-background-divider rounded-lg">
            <FlatList
              data={showDistricts ? activeDistricts : cityOptions}
              keyExtractor={(item) => String(item.id)}
              showsVerticalScrollIndicator={false}
              ListHeaderComponent={
                showDistricts ? (
                  <TouchableOpacity
                    onPress={onSelectAllDistricts}
                    className="flex-row items-center justify-between px-4 py-3 border-b border-background-divider"
                  >
                    <Text className="text-sm text-text-dark">Tất cả quận/huyện</Text>
                    {selectedCity?.id === activeCity?.id && !selectedDistrict ? (
                      <Icon name="Check" size={16} color={colors.primary} />
                    ) : null}
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    onPress={onSelectNational}
                    className="flex-row items-center justify-between px-4 py-3 border-b border-background-divider"
                  >
                    <Text className="text-sm text-text-dark">Toàn Quốc</Text>
                    {!selectedCity ? <Icon name="Check" size={16} color={colors.primary} /> : null}
                  </TouchableOpacity>
                )
              }
              renderItem={({ item, index }) => (
                <TouchableOpacity
                  onPress={() => (showDistricts ? onSelectDistrict(item) : onSelectCity(item))}
                  className={`flex-row items-center justify-between px-4 py-3 ${index < ((showDistricts ? activeDistricts.length : cityOptions.length) || 0) - 1 ? 'border-b border-background-divider' : ''}`}
                >
                  <Text className="text-sm text-text-dark">{item.name}</Text>
                  {showDistricts ? (
                    selectedDistrict?.id === item.id ? <Icon name="Check" size={16} color={colors.primary} /> : null
                  ) : selectedCity?.id === item.id ? (
                    <Icon name="Check" size={16} color={colors.primary} />
                  ) : null}
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <View className="px-4 py-6 items-center">
                  <Text className="text-sm text-text-subtle">
                    {isLoading ? 'Đang tải...' : (error?.message || (showDistricts ? 'Không có quận/huyện' : 'Không có dữ liệu'))}
                  </Text>
                </View>
              }
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};
