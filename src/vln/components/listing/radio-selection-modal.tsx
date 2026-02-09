import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, Pressable } from 'react-native';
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

export const RadioSelectionModal: React.FC<RadioSelectionModalProps> = ({
    visible,
    onClose,
    title,
    items,
    selectedItem,
    onApply
}) => {
    const [current, setCurrent] = useState<string | null>(null);

    useEffect(() => {
        setCurrent(selectedItem ?? null);
    }, [selectedItem, visible]);

    const handleReset = () => {
        setCurrent(null);
    };

    const handleApply = () => {
        onApply(current);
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
                        <View className="flex-row items-center justify-between py-4 border-b border-[#e3e3e5]">
                            <TouchableOpacity onPress={onClose} className="w-[24px]">
                                <Icon name="ChevronLeft" size={24} color="#212325" />
                            </TouchableOpacity>
                            <Text className="flex-1 text-center text-[18px] font-bold text-[#212325]">{title}</Text>
                            <View className="w-[24px]" />
                        </View>
                    )}
                    footer={(
                        <View className="flex-row gap-3 py-3 border-t border-[#e3e3e5]">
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
                                    Áp dụng {current ? '(1)' : ''}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}
                >
                    {/* Content */}
                    <ScrollView className="flex-1 px-4 py-4">
                        {items.map((item, index) => {
                            const isSelected = current === item;
                            return (
                                <TouchableOpacity
                                    key={`${item}-${index}`}
                                    className="flex-row items-center py-3"
                                    onPress={() => setCurrent(item)}
                                >
                                    <View className={`w-5 h-5 rounded-full border-2 mr-3 items-center justify-center ${isSelected ? 'border-[#084ab9]' : 'border-[#e3e3e5]'
                                        }`}>
                                        {isSelected && (
                                            <View className="w-3 h-3 rounded-full bg-[#084ab9]" />
                                        )}
                                    </View>
                                    <Text className="text-[14px] text-[#212325]">{item}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                </SafeModal>
            </View>
        </Modal>
    );
};
