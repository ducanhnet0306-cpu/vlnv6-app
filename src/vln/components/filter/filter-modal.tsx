import FooterActions from '@/components/filter/footer-actions';
import { Icon } from '@/components/ui/icon';
import { FilterModalProps } from '@/types/filter-modal';
import React from 'react';
import { Modal, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FilterContent } from './filter-content';
import { FilterHeader } from './filter-header';
import { useFilterLogic } from './hooks/use-filter-logic';

const styles = StyleSheet.create({
    // Lớp nền nằm phía sau tất cả nội dung thông qua absoluteFillObject + thứ tự hiển thị.
    // Sử dụng backgroundColor trực tiếp (không phải opacity) để các phần tử con không bao giờ bị mờ.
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

export const FilterModal: React.FC<FilterModalProps> = ({ visible, onClose, onApply }) => {
    const {
        activeView,
        gender,
        goMain,
        openIndustry,
        openSalary,
        openJobType,
        toggleGender,
        handleApply,
        handleReset,
        handleRequestClose,
    } = useFilterLogic({ visible, onClose, onApply });

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            statusBarTranslucent
            onRequestClose={handleRequestClose}
        >
            {/* Lớp 1 – nền: fill đầy, chỉ rgba, không bao giờ ảnh hưởng đến các phần tử con */}
            <View style={styles.backdrop} />

            {/* Lớp 2 – nội dung: được hiển thị sau lớp nền nên nó nằm ở trên cùng */}
            <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
                <View style={styles.topRow}>
                    <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
                        <Icon name="X" size={24} color="#262626" strokeWidth={2} />
                    </TouchableOpacity>
                </View>

                <View style={styles.card}>
                    <FilterHeader activeView={activeView} onBack={goMain} />
                    <FilterContent
                        activeView={activeView}
                        gender={gender}
                        onOpenIndustry={openIndustry}
                        onOpenSalary={openSalary}
                        onOpenJobType={openJobType}
                        onToggleGender={toggleGender}
                    />
                </View>

                <FooterActions onReset={handleReset} onApply={handleApply} />
            </SafeAreaView>
        </Modal>
    );
};

