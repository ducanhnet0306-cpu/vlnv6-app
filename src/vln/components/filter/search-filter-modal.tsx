import FooterActions from '@/components/filter/footer-actions';
import { Icon } from '@/components/ui/icon';
import { FilterModalProps } from '@/types/filter-modal';
import React from 'react';
import { Modal, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SearchFilterContent } from './search-filter-content';
import { useSearchFilterLogic } from './hooks/use-search-filter-logic';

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
        handleSelectWard,
        handleSelectIndustry,
        handleApply,
        handleReset,
        handleRequestClose,
    } = useSearchFilterLogic({ onClose, onApply });

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            statusBarTranslucent
            onRequestClose={handleRequestClose}
        >
            {/* Backdrop */}
            <View style={styles.backdrop} />

            <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
                {/* Close button — always visible */}
                <View style={styles.topRow}>
                    <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
                        <Icon name="X" size={24} color="#262626" strokeWidth={2} />
                    </TouchableOpacity>
                </View>

                {/* Content: 3 accordion cards or inline location picker */}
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
                    onSelectWard={handleSelectWard}
                    onSelectIndustry={handleSelectIndustry}
                />

                <FooterActions onReset={handleReset} onApply={handleApply} />
            </SafeAreaView>
        </Modal>
    );
};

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

