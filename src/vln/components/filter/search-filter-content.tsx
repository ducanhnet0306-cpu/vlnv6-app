import React from 'react';
import {
    ExpandedSection,
    LocationItem,
    LocationLevel,
    SearchFormState,
} from './hooks/use-search-filter-logic';
import SearchMainView from './views/search-main-view';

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

// Routes are now handled inline: LocationSection embeds its own pickers.
export const SearchFilterContent: React.FC<Props> = React.memo(({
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
        onSelectWard={onSelectWard}
        onSelectIndustry={onSelectIndustry}
    />
));

SearchFilterContent.displayName = 'SearchFilterContent';

