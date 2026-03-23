import React from 'react';
import { Modal, Pressable, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/themed';
import { Icon } from '../ui/icon';
import { useGetCommonConfig } from '@/hooks/services/use-common-config-service';

interface SortDropdownProps {
    value: string;
    onChange: (value: string) => void;
}

export const SortDropdown: React.FC<SortDropdownProps> = ({ value, onChange }) => {
    const [sortDropdownOpen, setSortDropdownOpen] = React.useState(false);
    const [localValue, setLocalValue] = React.useState(value);

    // Đồng bộ khi prop thay đổi từ bên ngoài (ví dụ: URL sync, reset)
    React.useEffect(() => {
        setLocalValue(value);
    }, [value]);

    const { data: filterConfigData } = useGetCommonConfig();

    const sortItems = React.useMemo(() => {
        const raw = filterConfigData?.job_sort ?? [];
        if (Array.isArray(raw) && raw.length > 0) return raw;
        return [];
    }, [filterConfigData?.job_sort]);

    const options: { value: string; label: string }[] = React.useMemo(() =>
        sortItems
            .map((item) => ({ value: item?.id !== undefined ? String(item.id) : '', label: item?.name || '' }))
            .filter((it) => it.value && it.label),
        [sortItems]
    );

    const selectedLabel = React.useMemo(
        () => options.find((opt) => opt.value === localValue)?.label || options[0]?.label || 'Sắp xếp',
        [options, localValue]
    );

    const handleSelect = (optionValue: string) => {
        setLocalValue(optionValue); // cập nhật UI ngay lập tức
        onChange(optionValue);
        setSortDropdownOpen(false);
    };

    return (
        <>
            <TouchableOpacity
                className="flex-row items-center gap-1 pt-4 pb-2"
                hitSlop={{ top: 6, bottom: 10, left: 8, right: 8 }}
                onPress={() => setSortDropdownOpen(true)}
            >
                <Text className="text-sm text-text-main font-normal">{selectedLabel}</Text>
                <Icon name={'ArrowUpDown'} size={16} color="#212325" />
            </TouchableOpacity>

            <Modal
                visible={sortDropdownOpen}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setSortDropdownOpen(false)}
            >
                <View className="flex-1 bg-black/50">
                    <Pressable className="flex-1" onPress={() => setSortDropdownOpen(false)} />

                    <View className="bg-white rounded-t-2xl overflow-hidden">
                        <View className="flex-row items-center justify-between px-4 py-4 border-b border-background-border">
                            <View className="w-[24px]" />
                            <Text className="flex-1 text-center text-[18px] font-bold text-[#212325]">
                                Sắp xếp tin theo
                            </Text>
                            <TouchableOpacity onPress={() => setSortDropdownOpen(false)} className="w-[24px] items-center">
                                <Icon name="X" size={22} color="#212325" />
                            </TouchableOpacity>
                        </View>
                        <View className="px-4 pb-36">
                            {options.map((option) => {
                                const isSelected = option.value === localValue;
                                return (
                                    <TouchableOpacity
                                        key={option.value}
                                        className="flex-row items-center justify-between py-4 border-b border-background-border last:border-b-0"
                                        onPress={() => handleSelect(option.value)}
                                    >
                                        <Text className="text-base text-text-main">{option.label}</Text>
                                        <View
                                            className={`w-5 h-5 rounded-full border-2 items-center justify-center ${isSelected ? 'border-primary' : 'border-background-border'
                                                }`}
                                        >
                                            {isSelected && (
                                                <View className="w-3 h-3 rounded-full bg-primary" />
                                            )}
                                        </View>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>
                </View>
            </Modal>
        </>
    );
};
