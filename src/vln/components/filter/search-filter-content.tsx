import React from 'react';
import {
    ExpandedSection,
    LocationItem,
    LocationLevel,
    SearchFormState,
} from './hooks/use-search-filter-logic';
import SearchMainView from './views/search/search-main-view';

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
    onSelectIndustry: (item: string | null) => void;
}

// Nội dung modal tìm kiếm (chỉ render view chính).
const SearchFilterContent: React.FC<Props> = React.memo(({
    form,
    expandedSection,
    locationLabel,
    activeLevel,
    setSection,
    setKeyword,
    setActiveLevel,
    onSelectProvince,
    onSelectDistrict,
    onSelectIndustry,
}) => (
    <SearchMainView
        form={form}
        expandedSection={expandedSection}
        locationLabel={locationLabel}
        activeLevel={activeLevel}
        setSection={setSection}
        setKeyword={setKeyword}
        setActiveLevel={setActiveLevel}
        onSelectProvince={onSelectProvince}
        onSelectDistrict={onSelectDistrict}
        onSelectIndustry={onSelectIndustry}
    />
));

SearchFilterContent.displayName = 'SearchFilterContent';

export { SearchFilterContent };

