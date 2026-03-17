import React, { useMemo, useState, useDeferredValue } from 'react';
import { View, Text, TouchableOpacity, Modal, TextInput, Pressable, FlatList, Platform, StyleSheet } from 'react-native';
import { SafeModal } from '@/components/ui/safe-modal';
import { Icon } from '../ui/icon';

interface SelectionModalProps {
    visible: boolean;
    onClose: () => void;
    title: string;
    items: string[];
    selectedItem: string | null;
    onSelect: (item: string) => void;
    searchPlaceholder?: string;
}

const styles = StyleSheet.create({
    searchInput: {
        height: 36,
        paddingVertical: 0,
        ...(Platform.OS === 'android' ? {
            textAlignVertical: 'center',
            includeFontPadding: false,
        } : null),
    },
});

const SelectionModalComponent: React.FC<SelectionModalProps> = ({
    visible,
    onClose,
    title,
    items,
    selectedItem,
    onSelect,
    searchPlaceholder = 'Tìm kiếm'
}) => {
    const [searchQuery, setSearchQuery] = useState('');
    const deferredQuery = useDeferredValue(searchQuery);

    const filteredOptions = useMemo(() => {
        const needle = deferredQuery.toLowerCase();
        return items.filter((item) => item.toLowerCase().includes(needle));
    }, [items, deferredQuery]);

    const handleSelectItem = (item: string) => {
        onSelect(item);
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
                <Pressable className="h-[6%]" onPress={onClose} />
                <SafeModal
                    header={(
                        <View className="flex-row items-center justify-between py-4 border-b border-background-border">
                            
                            <Text className="flex-1 text-center text-[18px] font-bold text-text-main">{title}</Text>
                            <View className="w-[24px]" />
                            <TouchableOpacity onPress={onClose} className="w-[24px]">
                                <Icon name="X" size={24} color="#212325" />
                            </TouchableOpacity>
                        </View>
                    )}
                >
                    {/* Thanh tìm kiếm. */}
                    <View className="px-4 py-3">
                        <View className="flex-row items-center bg-white border border-[#DDDDE3] rounded-full px-3">
                            <TextInput
                                className="flex-1 ml-2 text-sm text-text-main"
                                style={styles.searchInput}
                                placeholder={searchPlaceholder}
                                placeholderTextColor="#64646d"
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                            />
                            <Icon name="Search" size={20} color="#64646d" />
                        </View>
                    </View>

                    {/* Danh sách mục. */}
                    <FlatList
                        data={filteredOptions}
                        keyExtractor={(item, index) => `${item}-${index}`}
                        keyboardShouldPersistTaps="handled"
                        initialNumToRender={20}
                        maxToRenderPerBatch={20}
                        windowSize={5}
                        updateCellsBatchingPeriod={16}
                        removeClippedSubviews
                        renderItem={({ item }) => {
                            const isSelected = item === selectedItem;
                            return (
                                <TouchableOpacity
                                    className="flex-row items-center justify-between px-4 py-3 border-b border-background-border"
                                    onPress={() => handleSelectItem(item)}
                                >
                                    <Text className={`text-sm ${isSelected ? 'text-primary font-semibold' : 'text-text-main'}`}>
                                        {item}
                                    </Text>
                                    {isSelected && (
                                        <Icon name="Check" size={20} color="#084ab9" />
                                    )}
                                </TouchableOpacity>
                            );
                        }}
                    />
                </SafeModal>
            </View>
        </Modal>
    );
};

export const SelectionModal = React.memo(SelectionModalComponent);
