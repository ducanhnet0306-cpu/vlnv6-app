import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, TextInput, Pressable, FlatList } from 'react-native';
import { SafeModal } from '@/components/ui/safe-modal';
import { Icon } from '../ui/icon';
import {
    formatNumber,
    formatNumberWithSeparator,
    getSalarySummaryText,
    SalaryRangeOption,
} from '@/lib/utils/salary';
import { useFilterStore } from '@/store/use-filter-store';
import { useShallow } from 'zustand/react/shallow';

interface SalarySelectionModalProps {
    visible: boolean;
    onClose: () => void;
    selectedSalary: string | null;
    onApply: (salary: string) => void;
    ranges?: SalaryRangeOption[];
}

const SalarySelectionModalComponent: React.FC<SalarySelectionModalProps> = ({
    visible,
    onClose,
    selectedSalary,
    onApply,
    ranges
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
    } = useFilterStore(useShallow((state) => ({
        salaryMinInput: state.salaryMinInput,
        salaryMaxInput: state.salaryMaxInput,
        salarySelectedRange: state.salarySelectedRange,
        setSalaryMinInput: state.setSalaryMinInput,
        setSalaryMaxInput: state.setSalaryMaxInput,
        setSalarySelectedRange: state.setSalarySelectedRange,
        setSelectedSalary: state.setSelectedSalary,
        resetSalary: state.resetSalary,
    })));

    useEffect(() => {
        if (selectedSalary) {
            setSalarySelectedRange(selectedSalary);
        }
    }, [selectedSalary, setSalarySelectedRange]);

    const salaryRangeOptions = ranges && ranges.length > 0 ? ranges : [];

    const handleRangeSelect = (range: SalaryRangeOption) => {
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
        return getSalarySummaryText(salarySelectedRange, salaryRangeOptions, salaryMinInput, salaryMaxInput);
    };

    const selectedRangeCount = salarySelectedRange ? 1 : 0;

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View className="flex-1 bg-black/50">
                <Pressable className="h-[6%]" onPress={onClose} />

                <SafeModal
                    header={(
                        <View className="flex-row items-center justify-between py-4 border-b border-background-border">
                            <TouchableOpacity onPress={onClose} className="w-[24px]">
                                <Icon name="ChevronLeft" size={24} color="#212325" />
                            </TouchableOpacity>
                            <Text className="flex-1 text-center text-[18px] font-bold text-[#212325]">Mức lương</Text>
                            <View className="w-[24px]" />
                        </View>
                    )}
                    footer={(
                        <View className="flex-row gap-3 py-3 border-t border-background-border">
                            <TouchableOpacity
                                className="flex-1 py-3 rounded-lg border border-background-border items-center"
                                onPress={handleReset}
                            >
                                <Text className="text-[14px] font-semibold text-[#212325]">Đặt lại</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                className="flex-1 py-3 rounded-lg bg-primary items-center"
                                onPress={handleApply}
                            >
                                <Text className="text-[14px] font-semibold text-white">
                                    Áp dụng {selectedRangeCount > 0 && `(${selectedRangeCount})`}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}
                >
                    {/* Nội dung */}
                    {salaryRangeOptions.length === 0 ? (
                        <View className="flex-1 px-4 py-4">
                            <View className="flex-row gap-3 mb-2">
                                <View className="flex-1">
                                    <Text className="text-xs text-text-muted mb-2">Lương tối thiểu</Text>
                                    <TextInput
                                        className="px-3 py-2 border border-background-border rounded-lg text-sm"
                                        placeholder="3.000.000"
                                        keyboardType="numeric"
                                        value={salaryMinInput}
                                        onChangeText={handleMinSalaryChange}
                                    />
                                </View>
                                <View className="flex-1">
                                    <Text className="text-xs text-text-muted mb-2">Lương tối đa</Text>
                                    <TextInput
                                        className="px-3 py-2 border border-background-border rounded-lg text-sm"
                                        placeholder="5.000.000"
                                        keyboardType="numeric"
                                        value={salaryMaxInput}
                                        onChangeText={handleMaxSalaryChange}
                                    />
                                </View>
                            </View>

                            {getSummaryText() && (
                                <Text className="text-xs text-text-muted mb-2">
                                    {getSummaryText()}
                                </Text>
                            )}

                            <Text className="text-xs text-text-muted">Chưa có dữ liệu mức lương.</Text>
                        </View>
                    ) : (
                        <FlatList
                            data={salaryRangeOptions}
                            keyExtractor={(range, index) => `${range.label}-${index}`}
                            keyboardShouldPersistTaps="handled"
                            initialNumToRender={20}
                            maxToRenderPerBatch={20}
                            windowSize={5}
                            updateCellsBatchingPeriod={16}
                            removeClippedSubviews
                            ListHeaderComponent={
                                <View className="px-4 py-4">
                                    <View className="flex-row gap-3 mb-2">
                                        <View className="flex-1">
                                            <Text className="text-[12px] text-text-muted mb-2">Lương tối thiểu</Text>
                                            <TextInput
                                                className="px-3 py-2 border border-background-border rounded-lg text-[14px]"
                                                placeholder="3.000.000"
                                                keyboardType="numeric"
                                                value={salaryMinInput}
                                                onChangeText={handleMinSalaryChange}
                                            />
                                        </View>
                                        <View className="flex-1">
                                            <Text className="text-[12px] text-text-muted mb-2">Lương tối đa</Text>
                                            <TextInput
                                                className="px-3 py-2 border border-background-border rounded-lg text-[14px]"
                                                placeholder="5.000.000"
                                                keyboardType="numeric"
                                                value={salaryMaxInput}
                                                onChangeText={handleMaxSalaryChange}
                                            />
                                        </View>
                                    </View>

                                    {getSummaryText() && (
                                        <Text className="text-[12px] text-text-muted mb-2">
                                            {getSummaryText()}
                                        </Text>
                                    )}
                                </View>
                            }
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    className="flex-row items-center px-4 py-3"
                                    onPress={() => handleRangeSelect(item)}
                                >
                                    <View className={`w-5 h-5 rounded-full border-2 mr-3 items-center justify-center ${salarySelectedRange === item.label ? 'border-primary' : 'border-background-border'
                                        }`}>
                                        {salarySelectedRange === item.label && (
                                            <View className="w-3 h-3 rounded-full bg-primary" />
                                        )}
                                    </View>
                                    <Text className="text-sm text-text-main">
                                        {item.label}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        />
                    )}
                </SafeModal>
            </View>
        </Modal>
    );
};

export const SalarySelectionModal = React.memo(SalarySelectionModalComponent);
