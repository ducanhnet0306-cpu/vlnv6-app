import React, { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import {
    ExpandedSection,
    LocationItem,
    LocationLevel,
    SearchFormState,
} from '../hooks/use-search-filter-logic';
import SearchIndustryView from './search-industry-view';
import KeywordSection from './search-keyword-section';
import LocationSection from './search-location-section';
import SearchSection from './search-section';

interface Props {
    form: SearchFormState;
    expandedSection: ExpandedSection;
    locationLabel: string | null;
    activeLevel: LocationLevel;
    setSection: (s: ExpandedSection) => void;
    setKeyword: (v: string) => void;
    setActiveLevel: (level: LocationLevel) => void;
    onSelectProvince: (item: LocationItem | null) => void;
    onSelectDistrict: (item: LocationItem | null) => void;
    onSelectWard: (item: LocationItem | null) => void;
    onSelectIndustry: (item: string | null) => void;
}

const SearchMainView: React.FC<Props> = ({
    form,
    expandedSection,
    locationLabel,
    activeLevel,
    setSection,
    setKeyword,
    setActiveLevel,
    onSelectProvince,
    onSelectDistrict,
    onSelectWard,
    onSelectIndustry,
}) => {
    const openKeyword = useCallback(() => setSection('keyword'), [setSection]);
    const openLocation = useCallback(() => setSection('location'), [setSection]);
    const openIndustry = useCallback(() => setSection('industry'), [setSection]);

    return (
        <View style={styles.container}>
            <SearchSection
                isActive={expandedSection === 'keyword'}
                onPress={openKeyword}
                label="Tìm kiếm theo từ khóa"
                summary={form.keyword || null}
            >
                <KeywordSection value={form.keyword} onChange={setKeyword} />
            </SearchSection>

            <SearchSection
                isActive={expandedSection === 'location'}
                onPress={openLocation}
                label="Khu vực"
                summary={locationLabel}
            >
                <LocationSection
                    province={form.province}
                    district={form.district}
                    ward={form.ward}
                    activeLevel={activeLevel}
                    setActiveLevel={setActiveLevel}
                    onSelectProvince={onSelectProvince}
                    onSelectDistrict={onSelectDistrict}
                    onSelectWard={onSelectWard}
                />
            </SearchSection>

            <SearchSection
                isActive={expandedSection === 'industry'}
                onPress={openIndustry}
                label="Ngành nghề"
                summary={form.industry}
            >
                <SearchIndustryView
                    selectedValue={form.industry}
                    onSelect={onSelectIndustry}
                />
            </SearchSection>
        </View>
    );
};

export default React.memo(SearchMainView);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        gap: 12,
        paddingHorizontal: 16,
        paddingBottom: 4,
    },
});
