import { SafeModal } from '@/components/ui/safe-modal';
import { recentSearches } from '@/lib/data/mock-data';
import { useFilterStore } from '@/store/use-filter-store';
import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { Icon } from '../ui/icon';

interface SearchHeaderProps {
  onSearch?: (keyword: string) => void;
  placeholder?: string;
}

const SearchHeader: React.FC<SearchHeaderProps> = ({
  onSearch,
  placeholder = "Nhập tên công việc, công ty..."
}) => {
  const { searchKeyword, searchModalVisible, setSearchKeyword, setSearchModalVisible } = useFilterStore(useShallow((state) => ({
    searchKeyword: state.searchKeyword,
    searchModalVisible: state.searchModalVisible,
    setSearchKeyword: state.setSearchKeyword,
    setSearchModalVisible: state.setSearchModalVisible,
  })));

  // State cuc bo cho TextInput - tranh ghi SecureStore moi ky tu.
  const [localKeyword, setLocalKeyword] = useState(searchKeyword);

  // Dong bo khi store thay doi tu ben ngoai (vd: deep link, reset).
  useEffect(() => {
    setLocalKeyword(searchKeyword);
  }, [searchKeyword]);

  // Chi commit vao store khi nguoi dung nhan "Tim kiem" hoac chon tu danh sach.
  const handleSearch = useCallback((keyword: string) => {
    setSearchKeyword(keyword);
    onSearch?.(keyword);
    setSearchModalVisible(false);
  }, [setSearchKeyword, onSearch, setSearchModalVisible]);

  return (
    <>
      {/* Ô tìm kiếm - nhấn để mở hộp thoại */}
      <TouchableOpacity
        className="bg-white py-2.5 px-3 rounded-lg border border-background-border flex-row items-center"
        onPress={() => setSearchModalVisible(true)}
        activeOpacity={0.7}
      >
        <Icon name="Search" size={16} color="#64646d" />
        <Text className="flex-1 ml-2 text-sm text-text-placeholder">
          {searchKeyword || placeholder}
        </Text>
      </TouchableOpacity>

      {/* Hộp thoại tìm kiếm */}
      <Modal
        visible={searchModalVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setSearchModalVisible(false)}
      >
        <SafeModal
          header={(
            <View className="flex-row items-center py-3 border-b border-background-border">
              <View className="flex-1 flex-row items-center bg-[#f5f5f5] px-3 py-2 rounded-lg">
                <Icon name="Search" size={20} color="#64646d" />
                <TextInput
                  className="flex-1 ml-2 text-sm text-text-main"
                  placeholder={placeholder}
                  value={localKeyword}
                  onChangeText={setLocalKeyword}
                  autoFocus
                  returnKeyType="search"
                  onSubmitEditing={() => handleSearch(localKeyword)}
                />
              </View>
              <TouchableOpacity
                className="ml-3"
                onPress={() => setSearchModalVisible(false)}
              >
                <Icon name="X" size={24} color="#212325" />
              </TouchableOpacity>
            </View>
          )}
        >
          {/* Tìm kiếm gần đây */}
          <View className="px-4 py-4">
            <Text className="text-[16px] font-semibold text-[#212325] mb-3">
              Nhiều người cùng tìm
            </Text>
            {recentSearches.map((search, index) => (
              <TouchableOpacity
                key={`${search}-${index}`}
                className="py-3 border-b border-[#f5f5f5]"
                onPress={() => handleSearch(search)}
              >
                <Text className="text-[14px] text-[#212325]">{search}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </SafeModal>
      </Modal>
    </>
  );
};

export default React.memo(SearchHeader);