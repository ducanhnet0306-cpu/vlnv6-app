import React, { useEffect } from 'react';
import { KeyboardAvoidingView, Modal, Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import FooterActions from '@/components/filter/footer-actions';
import { Icon } from '@/components/ui/icon';
import { useFilterStore } from '@/store/use-filter-store';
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
    body: {
        flex: 1,
        gap: 12,
    },
    content: {
        flex: 1,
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

export const SearchFilterModal: React.FC = () => {
    const visible = useFilterStore((s) => s.basicFilterVisible);
    const insets = useSafeAreaInsets();

    // Khi màn hình chứa modal unmount, reset flag trong store.
    useEffect(() => () => { useFilterStore.getState().closeBasicFilter(); }, []);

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
        handleDismiss,
        handleRequestClose,
        draftCount,
    } = useSearchFilterLogic();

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
                <View style={[styles.topRow, { paddingTop: insets.top + 8 }]}>
                    <TouchableOpacity onPress={handleDismiss} style={styles.closeBtn} activeOpacity={0.7}>
                        <Icon name="X" size={24} color="#262626" strokeWidth={2} />
                    </TouchableOpacity>
                </View>

                {/* Nội dung chính: không bọc ScrollView để tránh nesting FlatList/ScrollView */}
                <KeyboardAvoidingView
                    style={styles.body}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
                    <View style={styles.content}>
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
                    </View>

                    <FooterActions
                        onReset={handleReset}
                        onApply={handleApply}
                        applyLabel={`Tìm kiếm ngay${draftCount > 0 ? ` (${draftCount})` : ''}`}
                    />
                </KeyboardAvoidingView>
            </SafeAreaView>
        </Modal>
    );
};

