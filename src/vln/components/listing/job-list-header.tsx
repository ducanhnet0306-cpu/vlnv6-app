import React from 'react';
import { Text, View as RNView } from 'react-native';
import { View } from '@/components/ui/themed';
import { SortDropdown } from './sort-dropdown';

type Props = {
    listHeader?: React.ReactNode;
    showCategoryGrid?: boolean;
    categoryGrid?: React.ReactNode;
    mode: 'search' | 'best' | 'suitable';
    suitableTotal: number;
    sortBy: string;
    setSortBy: (v: string) => void;
};

function JobListHeader({
    listHeader,
    showCategoryGrid,
    categoryGrid,
    mode,
    suitableTotal,
    sortBy,
    setSortBy,
}: Props) {
    return (
        <>
            {/* ListHeader từ index truyền vào (mode 'best'/'suitable'). Negative margin để full-bleed. */}
            {listHeader ? (
                <View style={{ marginHorizontal: -16, marginTop: -16 }}>{listHeader}</View>
            ) : showCategoryGrid && categoryGrid ? (
                <View>
                    {categoryGrid}
                    <RNView style={{ marginHorizontal: -16, height: 10, backgroundColor: '#f1f5f9' }} />
                </View>
            ) : null}

            {mode === 'suitable' ? (
                suitableTotal > 0 ? (
                    <View className="pt-4 pb-2 px-1">
                        <Text className="text-sm text-black">
                            Đang có {suitableTotal} việc làm phù hợp dành cho bạn
                        </Text>
                    </View>
                ) : null
            ) : (
                <View className="flex-row items-center justify-end bg-white">
                    <SortDropdown value={sortBy} onChange={setSortBy} />
                </View>
            )}
        </>
    );
}

export default React.memo(JobListHeader);
