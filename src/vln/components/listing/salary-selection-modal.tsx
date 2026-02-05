import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, TextInput, Pressable } from 'react-native';
import { Icon } from '../ui/icon';
import { salaryRangeOptions } from '@/lib/data/mock-data';
import { useFilterStore } from '@/store/use-filter-store';

interface SalarySelectionModalProps {
    visible: boolean;
    onClose: () => void;
    selectedSalary: string | null;
    onApply: (salary: string) => void;
}

export const SalarySelectionModal: React.FC<SalarySelectionModalProps> = ({
    visible,
    onClose,
    selectedSalary,
    onApply
}) => {
    const {
        salaryMinInput,
        salaryMaxInput,
        salarySelectedRange,
        setSalaryMinInput,
        setSalaryMaxInput,
        setSalarySelectedRange,
        setSelectedSalary,
        resetSalary,
    } = useFilterStore();

    useEffect(() => {
        if (selectedSalary) {
            setSalarySelectedRange(selectedSalary);
        }
    }, [selectedSalary, setSalarySelectedRange]);

    const formatNumberWithSeparator = (num: string): string => {
        return num.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    };

    const handleRangeSelect = (range: { label: string; min: number; max: number }) => {
        setSalarySelectedRange(range.label);
        const minValue = range.min === 0 ? '0' : formatNumberWithSeparator((range.min * 1000000).toString());
        setSalaryMinInput(minValue);

        const maxValue = formatNumberWithSeparator((range.max * 1000000).toString());
        setSalaryMaxInput(maxValue);
    };

    const handleReset = () => {
        resetSalary();
    };

    const handleApply = () => {
        if (salarySelectedRange) {
            setSelectedSalary(salarySelectedRange);
            onApply(salarySelectedRange);
        } else if (salaryMinInput || salaryMaxInput) {
            const label = `${salaryMinInput || '0'} - ${salaryMaxInput || '∞'} triệu`;
            setSelectedSalary(label);
            onApply(label);
        }
        onClose();
    };

    const formatNumber = (text: string) => {
        const cleaned = text.replace(/[^0-9]/g, '');
        return cleaned;
    };

    const toMillionLabel = (value: string) => {
        const cleaned = formatNumber(value);
        if (!cleaned) return '';
        const millions = Math.round(Number(cleaned) / 1_000_000);
        return `${millions}`;
    };

    const handleMinSalaryChange = (text: string) => {
        setSalarySelectedRange(null);
        const cleaned = formatNumber(text);
        const formatted = cleaned ? formatNumberWithSeparator(cleaned) : '';
        setSalaryMinInput(formatted);
    };

    const handleMaxSalaryChange = (text: string) => {
        setSalarySelectedRange(null);
        const cleaned = formatNumber(text);
        const formatted = cleaned ? formatNumberWithSeparator(cleaned) : '';
        setSalaryMaxInput(formatted);
    };

    const getSummaryText = () => {
        if (salarySelectedRange) {
            const range = salaryRangeOptions.find(r => r.label === salarySelectedRange);
            if (range) {
                if (range.min === 0) {
                    return `Dưới ${range.max} triệu`;
                } else if (range.max === 5000) {
                    return `Từ ${range.min} triệu đến ${range.max / 1000} tỷ`;
                }
                return `Từ ${range.min} triệu đến ${range.max} triệu`;
            }
        }
        if (salaryMinInput && salaryMaxInput) {
            const minLabel = toMillionLabel(salaryMinInput);
            const maxLabel = toMillionLabel(salaryMaxInput);
            return `${minLabel} triệu đến ${maxLabel} triệu`;
        }
        return '';
    };

    const selectedCount = salarySelectedRange ? 1 : 0;

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View className="flex-1 bg-black/50">
                <Pressable className="h-[6%]" onPress={onClose} />

                <View className="flex-1 bg-white">
                    {/* Tiêu đề */}
                    <View className="flex-row items-center justify-between px-4 py-4 border-b border-[#e3e3e5]">
                        <TouchableOpacity onPress={onClose} className="w-[24px]">
                            <Icon name="ChevronLeft" size={24} color="#212325" />
                        </TouchableOpacity>
                        <Text className="flex-1 text-center text-[18px] font-bold text-[#212325]">Mức lương</Text>
                        <View className="w-[24px]" />
                    </View>

                    {/* Nội dung */}
                    <ScrollView className="flex-1 px-4 py-4">
                        {/* Input */}
                        <View className="flex-row gap-3 mb-2">
                            <View className="flex-1">
                                <Text className="text-[12px] text-[#64646d] mb-2">Lương tối thiểu</Text>
                                <TextInput
                                    className="px-3 py-2 border border-[#e3e3e5] rounded-lg text-[14px]"
                                    placeholder="3.000.000"
                                    keyboardType="numeric"
                                    value={salaryMinInput}
                                    onChangeText={handleMinSalaryChange}
                                />
                            </View>
                            <View className="flex-1">
                                <Text className="text-[12px] text-[#64646d] mb-2">Lương tối đa</Text>
                                <TextInput
                                    className="px-3 py-2 border border-[#e3e3e5] rounded-lg text-[14px]"
                                    placeholder="5.000.000"
                                    keyboardType="numeric"
                                    value={salaryMaxInput}
                                    onChangeText={handleMaxSalaryChange}
                                />
                            </View>
                        </View>

                        {/* Summary line */}
                        {getSummaryText() && (
                            <Text className="text-[12px] text-[#64646d] mb-2">
                                {getSummaryText()}
                            </Text>
                        )}

                        {/* Radio selection */}
                        <View>
                            {salaryRangeOptions.map((range, index) => (
                                <TouchableOpacity
                                    key={index}
                                    className="flex-row items-center py-3"
                                    onPress={() => handleRangeSelect(range)}
                                >
                                    <View className={`w-5 h-5 rounded-full border-2 mr-3 items-center justify-center ${salarySelectedRange === range.label ? 'border-[#084ab9]' : 'border-[#e3e3e5]'
                                        }`}>
                                        {salarySelectedRange === range.label && (
                                            <View className="w-3 h-3 rounded-full bg-[#084ab9]" />
                                        )}
                                    </View>
                                    <Text className="text-[14px] text-[#212325]">
                                        {range.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </ScrollView>

                    {/* Footer */}
                    <View className="flex-row gap-3 px-4 py-3 border-t border-[#e3e3e5]">
                        <TouchableOpacity
                            className="flex-1 py-3 rounded-lg border border-[#e3e3e5] items-center"
                            onPress={handleReset}
                        >
                            <Text className="text-[14px] font-semibold text-[#212325]">Đặt lại</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            className="flex-1 py-3 rounded-lg bg-[#084ab9] items-center"
                            onPress={handleApply}
                        >
                            <Text className="text-[14px] font-semibold text-white">
                                Áp dụng {selectedCount > 0 && `(${selectedCount})`}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};
