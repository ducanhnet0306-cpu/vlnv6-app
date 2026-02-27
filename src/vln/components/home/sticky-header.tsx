import React, { useMemo } from 'react';
import { TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { View, Text } from '@/components/ui/themed';
import { Icon } from '@/components/ui/icon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '@/constants/colors';

interface StickyHeaderProps {
  visible: boolean;
  locationName: string;
  onOpenLocation: () => void;
}

export const StickyHeader: React.FC<StickyHeaderProps> = ({ visible, locationName, onOpenLocation }) => {
  const insets = useSafeAreaInsets();

  const dynamicStyles = useMemo(() => StyleSheet.create({
    container: {
      paddingTop: insets.top,
    }
  }), [insets.top]);

  if (!visible) return null;

  return (
    <View
      className="absolute top-0 left-0 right-0 bg-white z-[1000]"
      style={dynamicStyles.container}
    >
      <View className="px-gutter-sm py-gutter-sm">
        <View className="flex-row items-center gap-gap-sm h-[40px] px-gutter-sm bg-white border border-surface-divider rounded-lg">
          <TextInput
            placeholder="Nhập tên công việc, công ty..."
            placeholderTextColor={colors.cement}
            className="flex-1 h-full text-sm text-black"
          />
          <View className="w-px h-[60%] bg-gray-300" />
          <TouchableOpacity className="flex-row items-center gap-1" onPress={onOpenLocation}>
            <Icon name="MapPin" size={14} color={colors.darker} />
            <Text className="text-gray-700 text-xs font-medium max-w-chip" numberOfLines={1}>{locationName}</Text>
            <Icon name="ChevronDown" size={12} color={colors.cement} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};
