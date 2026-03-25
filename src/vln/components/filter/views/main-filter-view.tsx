import { useFilterOptions } from '@/hooks/use-filter-options';
import { getSalaryDisplay } from '@/lib/utils/salary-format';
import { useFilterStore } from '@/store/use-filter-store';
import React, { useCallback } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import FilterChip from '@/components/filter/filter-chip';
import FilterSection from '@/components/filter/filter-section';
import SelectField from '@/components/filter/select-field';

const GENDER_OPTIONS = ['Nam', 'Nữ', 'Không yêu cầu'] as const;

const styles = StyleSheet.create({
    loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    loadingText: { marginTop: 12, fontSize: 13, color: '#6B7280' },
    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 16,
        gap: 16,
    },
    chipsRow: { flexDirection: 'row', flexWrap: 'wrap' },
});

// ── OptionChip wrapper ───────────────────────────────────────
// Cô lập onPress để tránh toàn bộ chip re-render khi parent render.
interface OptionChipProps {
    option: string;
    selected: boolean;
    onToggle: (option: string) => void;
}

const OptionChip = React.memo<OptionChipProps>(({ option, selected, onToggle }) => {
    const handlePress = useCallback(() => onToggle(option), [onToggle, option]);
    return (
        <FilterChip
            label={option}
            selected={selected}
            onPress={handlePress}
        />
    );
});
OptionChip.displayName = 'OptionChip';

// ── MainFilterView ───────────────────────────────────────────
interface Props {
    gender: string[];
    onOpenIndustry: () => void;
    onOpenSalary: () => void;
    onOpenJobType: () => void;
    onToggleGender: (option: string) => void;
}

// Memoized: chỉ re-render khi gender hoặc callback thay đổi.
export const MainFilterView: React.FC<Props> = React.memo(({
    gender, onOpenIndustry, onOpenSalary, onOpenJobType, onToggleGender,
}) => {
    const {
        selectedIndustry, selectedSalary, selectedJobType,
        educationLevel, experience,
        setEducationLevel, setExperience,
    } = useFilterStore(useShallow((state) => ({
        selectedIndustry: state.selectedIndustry,
        selectedSalary: state.selectedSalary,
        selectedJobType: state.selectedJobType,
        educationLevel: state.educationLevel,
        experience: state.experience,
        setEducationLevel: state.setEducationLevel,
        setExperience: state.setExperience,
    })));

    const { educationOptions, experienceOptions, isLoading } = useFilterOptions();

    const toggleEducation = useCallback(
        (option: string) => setEducationLevel(prev => prev.includes(option) ? [] : [option]),
        [setEducationLevel],
    );

    const toggleExperience = useCallback(
        (option: string) => setExperience(prev => prev.includes(option) ? [] : [option]),
        [setExperience],
    );

    if (isLoading) {
        return (
            <View style={styles.loading}>
                <ActivityIndicator size="large" color="#084ab9" />
                <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
            </View>
        );
    }

    return (
        <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
        >
            <FilterSection title="">
                <SelectField
                    label="Ngành nghề"
                    value={selectedIndustry && selectedIndustry !== 'Tất cả' ? selectedIndustry : null}
                    onPress={onOpenIndustry}
                />
                <SelectField
                    label="Mức lương"
                    value={getSalaryDisplay(selectedSalary)}
                    onPress={onOpenSalary}
                />
                <SelectField
                    label="Loại hình công việc"
                    value={selectedJobType && selectedJobType !== 'Tất cả' ? selectedJobType : null}
                    onPress={onOpenJobType}
                />
            </FilterSection>

            <FilterSection title="Trình độ học vấn">
                <View style={styles.chipsRow}>
                    {educationOptions.map((option: string, idx: number) => (
                        <OptionChip
                            key={`edu-${option}-${idx}`}
                            option={option}
                            selected={educationLevel.includes(option)}
                            onToggle={toggleEducation}
                        />
                    ))}
                </View>
            </FilterSection>

            <FilterSection title="Kinh nghiệm làm việc">
                <View style={styles.chipsRow}>
                    {experienceOptions.map((option: string, idx: number) => (
                        <OptionChip
                            key={`exp-${option}-${idx}`}
                            option={option}
                            selected={experience.includes(option)}
                            onToggle={toggleExperience}
                        />
                    ))}
                </View>
            </FilterSection>

            <FilterSection title="Giới tính">
                <View style={styles.chipsRow}>
                    {GENDER_OPTIONS.map((option) => (
                        <OptionChip
                            key={`gender-${option}`}
                            option={option}
                            selected={gender.includes(option)}
                            onToggle={onToggleGender}
                        />
                    ))}
                </View>
            </FilterSection>
        </ScrollView>
    );
});

MainFilterView.displayName = 'MainFilterView';
