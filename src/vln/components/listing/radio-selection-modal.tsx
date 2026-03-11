import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, Pressable, FlatList } from 'react-native';
import { SafeModal } from '@/components/ui/safe-modal';
import { Icon } from '../ui/icon';

interface RadioSelectionModalProps {
    visible: boolean;
    onClose: () => void;
    title: string;
    items: string[];
    selectedItem: string | null;
    onApply: (item: string | null) => void;
}

const RadioSelectionModalComponent: React.FC<RadioSelectionModalProps> = ({
    visible,
    onClose,
    title,
    items,
    selectedItem,
    onApply
}) => {
    const [selectedValue, setSelectedValue] = useState<string | null>(null);

    useEffect(() => {
        setSelectedValue(selectedItem ?? null);
    }, [selectedItem, visible]);

    const handleReset = () => {
        setSelectedValue(null);
    };

    const handleApply = () => {
        onApply(selectedValue);
        onClose();
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View className="flex-1 bg-black/50">
                <Pressable className="h-[5%]" onPress={onClose} />

                <SafeModal
                    header={(
                        <View className="flex-row items-center justify-between py-4 border-b border-background-border">
                            <TouchableOpacity onPress={onClose} className="w-[24px]">
                                <Icon name="ChevronLeft" size={24} color="#212325" />
                            </TouchableOpacity>
                            <Text className="flex-1 text-center text-[18px] font-bold text-[#212325]">{title}</Text>
                            <View className="w-[24px]" />
                        </View>
                    )}
                    footer={(
                        <View className="flex-row gap-3 py-3 border-t border-background-border">
                            <TouchableOpacity
                                className="flex-1 py-3 rounded-lg border border-background-border items-center"
                                onPress={handleReset}
                            >
                                <Text className="text-sm font-semibold text-text-main">Đặt lại</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                className="flex-1 py-3 rounded-lg bg-primary items-center"
                                onPress={handleApply}
                            >
                                <Text className="text-sm font-semibold text-white">
                                    Áp dụng {selectedValue ? '(1)' : ''}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}
                >
                    {/* Nội dung. */}
                    <FlatList
                        data={items}
                        keyExtractor={(item, index) => `${item}-${index}`}
                        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 16 }}
                        keyboardShouldPersistTaps="handled"
                        initialNumToRender={20}
                        maxToRenderPerBatch={20}
                        windowSize={5}
                        updateCellsBatchingPeriod={16}
                        removeClippedSubviews
                        renderItem={({ item }) => {
                            const isSelected = selectedValue === item;
                            return (
                                <TouchableOpacity
                                    className="flex-row items-center py-3"
                                    onPress={() => setSelectedValue(item)}
                                >
                                    <View className={`w-5 h-5 rounded-full border-2 mr-3 items-center justify-center ${isSelected ? 'border-primary' : 'border-background-border'
                                        }`}>
                                        {isSelected && (
                                            <View className="w-3 h-3 rounded-full bg-primary" />
                                        )}
                                    </View>
                                    <Text className="text-sm text-text-main">{item}</Text>
                                </TouchableOpacity>
                            );
                        }}
                    />
                </SafeModal>
            </View>
        </Modal>
    );
};

export const RadioSelectionModal = React.memo(RadioSelectionModalComponent);
