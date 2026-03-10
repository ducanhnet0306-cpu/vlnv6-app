import React, { memo } from 'react';
import { LayoutChangeEvent, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { View } from '@/components/ui/themed';
import { Icon } from '@/components/ui/icon';
import colors from '@/constants/colors';

const styles = StyleSheet.create({
  searchInput: { lineHeight: 16 },
});

interface HomeSearchBarProps {
  keyword: string;
  onKeywordChange: (value: string) => void;
  onSubmit: () => void;
  onLayout?: (event: LayoutChangeEvent) => void;
  inputContainerClassName: string;
}

export const HomeSearchBar: React.FC<HomeSearchBarProps> = memo(({
  keyword,
  onKeywordChange,
  onSubmit,
  onLayout,
  inputContainerClassName,
}) => {
  return (
    <View className="w-full flex-row items-center gap-lg" onLayout={onLayout}>
      <View className="w-6 h-6 items-center justify-center">
        <Icon name="Menu" size={24} color={colors.darkest} strokeWidth={2} />
      </View>

      <View className={inputContainerClassName}>
        <TextInput
          placeholder="Nhập tên công việc, công ty..."
          placeholderTextColor={colors.cement}
          className="flex-1 text-xs text-text-dark p-0"
          style={styles.searchInput}
          value={keyword}
          onChangeText={onKeywordChange}
          returnKeyType="search"
          onSubmitEditing={onSubmit}
        />
        <TouchableOpacity className="items-center justify-center pl-sm" onPress={onSubmit}>
          <Icon name="Search" size={16} color={colors.cement} />
        </TouchableOpacity>
      </View>
    </View>
  );
});

HomeSearchBar.displayName = 'HomeSearchBar';
