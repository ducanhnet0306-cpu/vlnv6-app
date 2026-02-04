import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, StyleSheet, Pressable } from 'react-native';
import { Icon } from '../ui/icon';

// Mock data cho từ khóa tìm kiếm gần đây
const recentSearches = [
  "Thợ mộc tại Thủ Đức",
  "Thư ký",
  "Kế toán ở Hóc Môn",
  "Giao hàng TP.HCM",
  "Tài xế quận 3"
];

interface SearchHeaderProps {
  onSearch?: (keyword: string) => void;
  placeholder?: string;
}

export const SearchHeader: React.FC<SearchHeaderProps> = ({ 
  onSearch,
  placeholder = "Nhập tên công việc, công ty..." 
}) => {
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');

  const handleSearch = (keyword: string) => {
    setSearchKeyword(keyword);
    onSearch?.(keyword);
    setSearchModalVisible(false);
  };

  return (
    <>
      {/* Search Input - Click to open modal */}
      <TouchableOpacity 
        className="bg-white mx-4 mt-3 mb-2 px-3 py-2.5 rounded-lg border border-[#e3e3e5] flex-row items-center"
        onPress={() => setSearchModalVisible(true)}
        activeOpacity={0.7}
      >
        <Icon name="Search" size={20} color="#64646d" />
        <Text className="flex-1 ml-2 text-[14px] text-[#9e9ea7]">
          {searchKeyword || placeholder}
        </Text>
      </TouchableOpacity>

      {/* Search Modal */}
      <Modal
        visible={searchModalVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setSearchModalVisible(false)}
      >
        <View className="flex-1 bg-white">
          {/* Header */}
          <View className="flex-row items-center px-4 py-3 border-b border-[#e3e3e5]">
            <View className="flex-1 flex-row items-center bg-[#f5f5f5] px-3 py-2 rounded-lg">
              <Icon name="Search" size={20} color="#64646d" />
              <TextInput
                className="flex-1 ml-2 text-[14px]"
                placeholder={placeholder}
                value={searchKeyword}
                onChangeText={setSearchKeyword}
                autoFocus
                returnKeyType="search"
                onSubmitEditing={() => handleSearch(searchKeyword)}
              />
            </View>
            <TouchableOpacity 
              className="ml-3"
              onPress={() => setSearchModalVisible(false)}
            >
              <Icon name="X" size={24} color="#212325" />
            </TouchableOpacity>
          </View>

          {/* Recent Searches */}
          <View className="px-4 py-4">
            <Text className="text-[16px] font-semibold text-[#212325] mb-3">
              Nhiều người cùng tìm
            </Text>
            {recentSearches.map((search, index) => (
              <TouchableOpacity
                key={index}
                className="py-3 border-b border-[#f5f5f5]"
                onPress={() => handleSearch(search)}
              >
                <Text className="text-[14px] text-[#212325]">{search}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </>
  );
};
