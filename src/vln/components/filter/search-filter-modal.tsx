import { useIsFocused } from '@react-navigation/native';
import React, { useEffect } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import FooterActions from '@/components/filter/footer-actions';
import { Icon } from '@/components/ui/icon';
import { useFilterStore } from '@/store/use-filter-store';
import SearchMainView from './views/search/search-main-view';
import { useSearchFilterLogic } from './hooks/use-search-filter-logic';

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

const SearchFilterModalVisible = React.memo(function SearchFilterModalVisible() {
    const insets = useSafeAreaInsets();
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

    // Sync draft fields từ appliedFilters khi modal mở.
    // Cần thiết vì hot/recent keyword đặt appliedFilters.industry nhưng xóa selectedIndustry khỏi draft.
    useEffect(() => {
        useFilterStore.getState().syncDraftFromApplied();
    }, []);

    return (
        <Modal
            visible
            animationType="slide"
            transparent
            statusBarTranslucent
            onRequestClose={handleRequestClose}
        >
            <Pressable style={styles.backdrop} onPress={handleDismiss} />

            <SafeAreaView style={styles.safeArea} edges={['bottom']}>
                <View style={[styles.topRow, { paddingTop: Math.max(insets.top, 10) }]}>
                    <TouchableOpacity onPress={handleDismiss} style={styles.closeBtn} activeOpacity={0.7}>
                        <Icon name="X" size={24} color="#262626" strokeWidth={2} />
                    </TouchableOpacity>
                </View>

                {/* Không bọc ScrollView — tránh nesting với FlatList bên trong */}
                <KeyboardAvoidingView
                    style={styles.body}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
                    <View style={styles.content}>
                        <SearchMainView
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
});

SearchFilterModalVisible.displayName = 'SearchFilterModalVisible';

export const SearchFilterModal: React.FC = React.memo(function SearchFilterModal() {
    const visible = useFilterStore((s) => s.basicFilterVisible);
    // Cùng lý do với FilterModal: thiếu isFocused sẽ mount 2 instance khi cả 2 screen sống trong stack.
    const isFocused = useIsFocused();

    // Reset khi màn hình unmount — tránh modal tự mở lại khi quay vào.
    useEffect(() => () => { useFilterStore.getState().closeBasicFilter(); }, []);

    if (!visible || !isFocused) {
        return null;
    }

    return <SearchFilterModalVisible />;
});

SearchFilterModal.displayName = 'SearchFilterModal';

