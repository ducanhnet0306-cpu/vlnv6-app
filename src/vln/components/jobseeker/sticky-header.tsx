import React, { useState } from 'react';
import { TouchableOpacity, TextInput, StyleSheet, Platform } from 'react-native';
import { View, Text } from '@/components/ui/themed';
import { Icon } from '@/components/ui/icon';
import { CityDto } from '@/types/location-dto';
import colors from '@/constants/colors';

interface StickyHeaderProps {
  visible: boolean;
  locationName: string;
  onOpenLocation: () => void;
}

export const StickyHeader: React.FC<StickyHeaderProps> = ({ visible, locationName, onOpenLocation }) => {
  if (!visible) return null;

  return (
    <View style={styles.container}>
      <View className="flex-1 bg-white border border-[#F0F0F0] rounded-lg flex-row items-center justify-between px-3 h-10">
        <TextInput 
          placeholder="Nhập tên công việc, công ty..."
          placeholderTextColor="#999"
          className="flex-1 h-full text-sm text-black"
        />
        <View className="w-[1px] h-[60%] bg-gray-300 mx-2" />
        <TouchableOpacity className="flex-row items-center gap-1" onPress={onOpenLocation}>
          <Icon name="MapPin" size={14} color="#333" />
          <Text className="text-gray-700 text-xs font-medium max-w-[80px]" numberOfLines={1}>{locationName}</Text>
          <Icon name="ChevronDown" size={12} color="#666" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: Platform.OS === 'ios' ? 50 : 30, // Status bar safe area
    paddingHorizontal: 12,
    paddingBottom: 12,
    backgroundColor: 'white',
    zIndex: 1000,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
});
