import { useFilterOptions } from '@/hooks/use-filter-options';
import { getSalaryDisplay } from '@/lib/utils/salary-format';
import { useFilterStore } from '@/store/use-filter-store';
import React, { useCallback } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import FilterChip from '@/components/filter/filter-chip';
import FilterSection from '@/components/filter/filter-section';
import SelectField from '@/components/filter/select-field';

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
    wrapper: { flex: 1 },
    disabledWrapper: { opacity: 0.4 },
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

interface GenderChipProps {
    option: { id: number; name: string };
    selected: boolean;
    onToggle: (option: { id: number; name: string }) => void;
}

const GenderChip = React.memo<GenderChipProps>(({ option, selected, onToggle }) => {
    const handlePress = useCallback(() => onToggle(option), [onToggle, option]);
    return <FilterChip label={option.name} selected={selected} onPress={handlePress} />;
});
GenderChip.displayName = 'GenderChip';

// ── MainFilterView ───────────────────────────────────────────
interface Props {
    onOpenIndustry: () => void;
    onOpenSalary: () => void;
    onOpenJobType: () => void;
    onOpenCity: () => void;
    onOpenDistrict: () => void;
}

// Memoized: chỉ re-render khi callback thay đổi.
export const MainFilterView: React.FC<Props> = React.memo((
    { onOpenIndustry, onOpenSalary, onOpenJobType, onOpenCity, onOpenDistrict },
) => {
    const {
        selectedIndustry, selectedSalary, selectedJobType,
        educationLevel, experience,
        setEducationLevel, setExperience,
        location,
        gender, setGender,
    } = useFilterStore(useShallow((state) => ({
        selectedIndustry: state.selectedIndustry,
        selectedSalary: state.selectedSalary,
        selectedJobType: state.selectedJobType,
        educationLevel: state.educationLevel,
        experience: state.experience,
        setEducationLevel: state.setEducationLevel,
        setExperience: state.setExperience,
        location: state.location,
        gender: state.gender,
        setGender: state.setGender,
    })));

    const { educationOptions, experienceOptions, genderOptions, isLoading, isError } = useFilterOptions();

    const provinceName = location?.province?.name ?? null;
    const districtName = location?.district?.name ?? null;

    const toggleGender = useCallback(
        (option: { id: number; name: string }) => setGender(gender === option.id ? null : option.id),
        [setGender, gender],
    );

    const toggleEducation = useCallback(
        (option: string) => setEducationLevel(educationLevel === option ? null : option),
        [setEducationLevel, educationLevel],
    );

    const toggleExperience = useCallback(
        (option: string) => setExperience(experience === option ? null : option),
        [setExperience, experience],
    );

    const handleClearProvince = useCallback(() => {
        useFilterStore.getState().resetLocation();
    }, []);

    const handleClearDistrict = useCallback(() => {
        const s = useFilterStore.getState();
        if (!s.location?.province) return;
        s.setLocationSelection({
            provinceName: s.location.province.name,
            provinceId: s.location.province.id,
        });
    }, []);

    const handleClearIndustry = useCallback(() => {
        useFilterStore.getState().setSelectedIndustry(null);
    }, []);

    const handleClearSalary = useCallback(() => {
        const s = useFilterStore.getState();
        s.setSelectedSalary(null);
        s.resetSalary();
    }, []);

    const handleClearJobType = useCallback(() => {
        useFilterStore.getState().setSelectedJobType(null);
    }, []);

    if (isLoading) {
        return (
            <View style={styles.loading}>
                <ActivityIndicator size="large" color="#084ab9" />
                <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
            </View>
        );
    }

    if (isError) {
        return (
            <View style={styles.loading}>
                <Text style={styles.loadingText}>Không thể tải dữ liệu bộ lọc. Vui lòng thử lại.</Text>
            </View>
        );
    }

    return (
        <View style={styles.wrapper}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                <FilterSection title="Khu vực">
                    <SelectField
                        label="Tỉnh / Thành"
                        value={provinceName}
                        onPress={onOpenCity}
                        onClear={handleClearProvince}
                    />
                    <View
                        style={!provinceName ? styles.disabledWrapper : undefined}
                        pointerEvents={!provinceName ? 'none' : 'auto'}
                    >
                        <SelectField
                            label="Quận / Huyện"
                            value={districtName}
                            onPress={onOpenDistrict}
                            onClear={handleClearDistrict}
                        />
                    </View>
                </FilterSection>

                <FilterSection title="Thông tin cơ bản">
                    <SelectField
                        label="Ngành nghề"
                        value={selectedIndustry && selectedIndustry !== 'Tất cả' ? selectedIndustry : null}
                        onPress={onOpenIndustry}
                        onClear={handleClearIndustry}
                    />
                    <SelectField
                        label="Mức lương"
                        value={getSalaryDisplay(selectedSalary)}
                        onPress={onOpenSalary}
                        onClear={handleClearSalary}
                    />
                    <SelectField
                        label="Loại hình công việc"
                        value={selectedJobType && selectedJobType !== 'Tất cả' ? selectedJobType : null}
                        onPress={onOpenJobType}
                        onClear={handleClearJobType}
                    />
                </FilterSection>

                <FilterSection title="Trình độ học vấn">
                    <View style={styles.chipsRow}>
                        {educationOptions.map((option: string, idx: number) => (
                            <OptionChip
                                key={`edu-${option}-${idx}`}
                                option={option}
                                selected={educationLevel === option}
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
                                selected={experience === option}
                                onToggle={toggleExperience}
                            />
                        ))}
                    </View>
                </FilterSection>

                <FilterSection title="Giới tính">
                    <View style={styles.chipsRow}>
                        {genderOptions.map((option) => (
                            <GenderChip
                                key={`gender-${option.id}`}
                                option={option}
                                selected={gender === option.id}
                                onToggle={toggleGender}
                            />
                        ))}
                    </View>
                </FilterSection>
            </ScrollView>
        </View>
    );
});

MainFilterView.displayName = 'MainFilterView';
