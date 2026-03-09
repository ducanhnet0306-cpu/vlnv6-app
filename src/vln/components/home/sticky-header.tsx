import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { View } from '@/components/ui/themed';
import { Icon } from '@/components/ui/icon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '@/constants/colors';
import { createSafeTopPadding } from '@/constants/styles';

const styles = StyleSheet.create({
  searchInput: { lineHeight: 16 },
});

interface StickyHeaderProps {
  visible: boolean;
  keyword?: string;
  onSearch: (keyword: string) => void;
}

export const StickyHeader: React.FC<StickyHeaderProps> = memo(({
  visible,
  keyword = '',
  onSearch,
}) => {
  const insets = useSafeAreaInsets();
  const [keywordInput, setKeywordInput] = useState(keyword);
  const safeTopStyle = useMemo(() => createSafeTopPadding(insets.top), [insets.top]);

  useEffect(() => {
    setKeywordInput(keyword);
  }, [keyword]);

  const submitSearch = useCallback(() => {
    onSearch(keywordInput.trim());
  }, [keywordInput, onSearch]);

  if (!visible) return null;

  return (
    <View
      className="absolute top-0 left-0 right-0 bg-white z-header border-b border-background-divider"
      style={safeTopStyle}
    >
      <View className="px-sm py-md">
        <View className="flex-row items-center gap-lg">
          <View className="w-6 h-6 items-center justify-center">
            <Icon name="Menu" size={24} color={colors.darkest} strokeWidth={2} />
          </View>

          <View className="flex-1 px-md py-sm bg-white border border-background-border rounded-sz-sm flex-row items-center justify-between">
            <TextInput
              placeholder="Nhập tên công việc, công ty..."
              placeholderTextColor={colors.cement}
              className="flex-1 text-xs text-text-dark p-0"
              style={styles.searchInput}
              value={keywordInput}
              onChangeText={setKeywordInput}
              returnKeyType="search"
              onSubmitEditing={submitSearch}
            />
            <TouchableOpacity className="items-center justify-center pl-sm" onPress={submitSearch}>
              <Icon name="Search" size={16} color={colors.cement} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
});

StickyHeader.displayName = 'StickyHeader';
