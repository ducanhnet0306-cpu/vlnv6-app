import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { View } from '@/components/ui/themed';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createSafeTopPadding } from '@/constants/styles';
import { HomeSearchBar } from './home-search-bar';

const styles = StyleSheet.create({
  searchPadding: { paddingHorizontal: 12, paddingVertical: 16 },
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
      <View style={styles.searchPadding}>
        <HomeSearchBar
          keyword={keywordInput}
          onKeywordChange={setKeywordInput}
          onSubmit={submitSearch}
          inputContainerClassName="flex-1 px-md py-sm bg-white border border-background-border rounded-sz-sm flex-row items-center justify-between"
        />
      </View>
    </View>
  );
});

StickyHeader.displayName = 'StickyHeader';
