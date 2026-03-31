import React from 'react';
import { Modal, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FooterActions from '@/components/filter/footer-actions';
import { Icon } from '@/components/ui/icon';
import { FilterModalProps } from '@/types/filter-modal';
import { SearchFilterContent } from './search-filter-content';
import { useSearchFilterLogic } from './hooks/use-search-filter-logic';

// Styles. Đặt trước export để dễ đọc và consistent.
const styles = StyleSheet.create({
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(217, 217, 217, 0.92)',
    },
    safeArea: {
        flex: 1,
        gap: 12,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        paddingHorizontal: 16,
        paddingTop: 8,
    },
    closeBtn: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.12,
        shadowRadius: 3,
        elevation: 2,
    },
});

/**
 * Modal tìm kiếm nhanh (Search Filter).
 * - Tách logic vào `useSearchFilterLogic`.
 * - Giữ UI thuần, không embed logic phức tạp ở đây.
 */
export const SearchFilterModal: React.FC<FilterModalProps> = ({ visible, onClose, onApply }) => {
    const {
        activeLevel,
        expandedSection,
        form,
        locationLabel,
        setSection,
        setActiveLevel,
        setKeyword,
        handleSelectProvince,
        handleSelectDistrict,
        handleSelectIndustry,
        handleApply,
        handleReset,
        handleRequestClose,
    } = useSearchFilterLogic({ onClose, onApply });

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent
            statusBarTranslucent
            onRequestClose={handleRequestClose}
        >
            {/* Lớp nền backdrop */}
            <View style={styles.backdrop} />

            <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
                {/* Close button (luôn hiển thị) */}
                <View style={styles.topRow}>
                    <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
                        <Icon name="X" size={24} color="#262626" strokeWidth={2} />
                    </TouchableOpacity>
                </View>

                {/* Nội dung chính: accordion hoặc picker nhúng */}
                <SearchFilterContent
                    form={form}
                    expandedSection={expandedSection}
                    locationLabel={locationLabel}
                    activeLevel={activeLevel}
                    setSection={setSection}
                    setKeyword={setKeyword}
                    setActiveLevel={setActiveLevel}
                    onSelectProvince={handleSelectProvince}
                    onSelectDistrict={handleSelectDistrict}
                    onSelectIndustry={handleSelectIndustry}
                />

                <FooterActions onReset={handleReset} onApply={handleApply} />
            </SafeAreaView>
        </Modal>
    );
};

