import React from 'react';
import { Pressable, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, View } from '@/components/ui/themed';
import { Icon } from '../ui/icon';
import { useCommonStore } from '@/store/use-comon-store';
import { FILTER_ID_SORT } from '@/constants/filter';
import { useShallow } from 'zustand/react/shallow';
import { useGetCommonConfig } from '@/hooks/services/use-common-config-service';

interface SortDropdownProps {
    value: string;
    onChange: (value: string) => void;
}

export const SortDropdown: React.FC<SortDropdownProps> = ({ value, onChange }) => {
    const { sortDropdownOpen, setSortDropdownOpen } = useCommonStore(useShallow((state) => ({
        sortDropdownOpen: state.sortDropdownOpen,
        setSortDropdownOpen: state.setSortDropdownOpen,
    })));
    const { data: filterConfigData } = useGetCommonConfig();

    const rawJobSort = (filterConfigData as any)?.job_sort ?? [];

    const sortItems = React.useMemo(() => {
        if (Array.isArray(rawJobSort) && rawJobSort.length > 0) return rawJobSort;
        return [];
    }, [filterConfigData]);

    const options: { value: string; label: string }[] = React.useMemo(() =>
        sortItems
            .map((item) => ({ value: item?.id !== undefined ? String(item.id) : '', label: item?.name || '' }))
            .filter((it) => it.value && it.label),
        [sortItems]
    );

    const selectedLabel = React.useMemo(() => options.find((opt) => opt.value === value)?.label || options[0]?.label || 'Sắp xếp', [options, value]);
    const selectedLabelColor = '#084ab9';

    return (
        <View className="relative" style={styles.dropdownRoot}>
            <TouchableOpacity
                className="flex-row items-center gap-1 py-1"
                onPress={() => setSortDropdownOpen(!sortDropdownOpen)}
            >
                <Text className="text-[14px] text-[#212325]">
                    Sắp xếp tin theo: <Text className="font-semibold" style={{ color: selectedLabelColor }}>{selectedLabel}</Text>
                </Text>
                <Icon name={sortDropdownOpen ? 'ChevronUp' : 'ChevronDown'} size={16} color="#212325" />
            </TouchableOpacity>

            {sortDropdownOpen && (
                <>
                    <Pressable
                        className="absolute inset-0 w-screen h-screen"
                        style={{ top: -1000, left: -1000, width: 10000, height: 10000 }}
                        onPress={() => setSortDropdownOpen(false)}
                    />
                    <View className="absolute top-full right-0 mt-1 bg-white rounded-lg border border-[#e3e3e5] shadow-lg z-50 min-w-[180px]">
                        {options.map((option) => (
                            <TouchableOpacity
                                key={option.value}
                                className={`px-4 py-3 ${option.value === value ? 'bg-[#f5f5f5]' : ''}`}
                                onPress={() => {
                                    console.log('SortDropdown: selected ->', option.value, option.label);
                                    onChange(option.value);
                                    setSortDropdownOpen(false);
                                }}
                            >
                                <Text className={`text-[14px] ${option.value === value ? 'text-[#212325] font-semibold' : 'text-[#212325]'
                                    }`}>
                                    {option.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    dropdownRoot: {
        zIndex: 60,
        elevation: 60,
    },
});
