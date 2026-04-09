import FooterActions from '@/components/filter/footer-actions';
import { Icon } from '@/components/ui/icon';
import { useFilterStore } from '@/store/use-filter-store';
import { useIsFocused } from '@react-navigation/native';
import React, { useEffect } from 'react';
import { Modal, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MainFilterView } from './views/filter-main-view';
import { FilterHeader } from './filter-header';
import { useFilterLogic } from './hooks/use-filter-logic';
import { CityView } from './views/filter-city-view';
import { DistrictView } from './views/filter-district-view';
import { IndustryView } from './views/filter-industry-view';
import { JobTypeView } from './views/filter-job-type-view';
import { SalaryView } from './views/filter-salary-view';

const styles = StyleSheet.create({
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(217, 217, 217, 0.96)',
    },
    safeArea: {
        flex: 1,
        gap: 16,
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
        // iOS shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.12,
        shadowRadius: 3,
        // Android shadow
        elevation: 2,
    },
    card: {
        flex: 1,
        marginHorizontal: 16,
        borderRadius: 20,
        backgroundColor: '#ffffff',
        overflow: 'hidden',
        // iOS shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        // Android shadow
        elevation: 3,
    },
});

const FilterModalVisible = React.memo(function FilterModalVisible() {
    const {
        activeView,
        goMain,
        openIndustry,
        openSalary,
        openJobType,
        openCity,
        openDistrict,
        handleApply,
        handleReset,
        handleDismiss,
        handleRequestClose,
        draftCount,
    } = useFilterLogic();

    // Sync draft fields từ appliedFilters khi modal mở.
    // Cần thiết vì hot/recent keyword đặt appliedFilters.industry nhưng xóa selectedIndustry khỏi draft.
    useEffect(() => {
        useFilterStore.getState().syncDraftFromApplied();
    }, []);

    return (
        <Modal
            visible
            animationType="slide"
            transparent={true}
            statusBarTranslucent
            onRequestClose={handleRequestClose}
        >
            <Pressable style={styles.backdrop} onPress={handleDismiss} />

            <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
                <View style={styles.topRow}>
                    <TouchableOpacity onPress={handleDismiss} style={styles.closeBtn} activeOpacity={0.7}>
                        <Icon name="X" size={24} color="#262626" strokeWidth={2} />
                    </TouchableOpacity>
                </View>

                <View style={styles.card}>
                    {activeView === 'main' ? (
                        <>
                            <FilterHeader activeView={activeView} onBack={goMain} />
                            <MainFilterView
                                onOpenIndustry={openIndustry}
                                onOpenSalary={openSalary}
                                onOpenJobType={openJobType}
                                onOpenCity={openCity}
                                onOpenDistrict={openDistrict}
                            />
                        </>
                    ) : activeView === 'city' ? (
                        <CityView onSelectCity={openDistrict} onBack={goMain} />
                    ) : activeView === 'district' ? (
                        <DistrictView onSelectDistrict={goMain} onBack={goMain} />
                    ) : (
                        <>
                            <FilterHeader activeView={activeView} onBack={goMain} />
                            {activeView === 'industry' && <IndustryView onSelect={goMain} />}
                            {activeView === 'salary' && <SalaryView onApply={goMain} />}
                            {activeView === 'jobType' && <JobTypeView onSelect={goMain} />}
                        </>
                    )}
                </View>

                {activeView === 'main' && (
                    <FooterActions
                        onReset={handleReset}
                        onApply={handleApply}
                        applyLabel={`Tìm kiếm ngay${draftCount > 0 ? ` (${draftCount})` : ''}`}
                    />
                )}
            </SafeAreaView>
        </Modal>
    );
});

FilterModalVisible.displayName = 'FilterModalVisible';

export const FilterModal: React.FC = React.memo(function FilterModal() {
    const visible = useFilterStore((s) => s.advancedFilterVisible);
    // Stack navigator giữ Home sống khi Listing đang mở — thiếu isFocused sẽ mount 2 instance → animation nát.
    const isFocused = useIsFocused();

    // Reset khi màn hình unmount — tránh modal tự mở lại khi quay vào.
    useEffect(() => () => { useFilterStore.getState().closeAdvancedFilter(); }, []);

    if (!visible || !isFocused) {
        return null;
    }

    return <FilterModalVisible />;
});

FilterModal.displayName = 'FilterModal';

