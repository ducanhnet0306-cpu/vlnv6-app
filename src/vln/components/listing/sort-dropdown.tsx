import React from 'react';
import { Pressable, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, View } from '@/components/ui/themed';
import { Icon } from '../ui/icon';
import { useCommonStore } from '@/store/use-comon-store';
import { useGetJobFilterConfig } from '@/hooks/services/use-filter-service';
import { FILTER_ID_SORT } from '@/constants/filter';
import { useShallow } from 'zustand/react/shallow';

interface SortDropdownProps {
    value: string;
    onChange: (value: string) => void;
}

export const SortDropdown: React.FC<SortDropdownProps> = ({ value, onChange }) => {
    const { sortDropdownOpen, setSortDropdownOpen } = useCommonStore(useShallow((state) => ({
        sortDropdownOpen: state.sortDropdownOpen,
        setSortDropdownOpen: state.setSortDropdownOpen,
    })));
    const { data: filterConfigData } = useGetJobFilterConfig();

    const configRoot = (filterConfigData as any)?.filters
        ? (filterConfigData as any)
        : (filterConfigData as any)?.data?.filters
            ? (filterConfigData as any).data
            : null;

    const filterMap = configRoot?.filters && typeof configRoot.filters === 'object' ? configRoot.filters : {};
    const sortConfig = filterMap[FILTER_ID_SORT.toString()] || filterMap[FILTER_ID_SORT] || null;
    const sortItems = Array.isArray(sortConfig?.items) ? sortConfig.items : [];

    const options: { value: string; label: string }[] = sortItems.map((item: { id?: number; name?: string }) => ({
        value: item?.id !== undefined ? item.id.toString() : '',
        label: item?.name || ''
    })).filter((item: { value: string; label: string }) => item.value && item.label);

    const selectedLabel = options.find(opt => opt.value === value)?.label || options[0]?.label || 'Sắp xếp';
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
