import React from 'react';
import { MainFilterView } from './views/filter-main-view';

interface Props {
    onOpenIndustry: () => void;
    onOpenSalary: () => void;
    onOpenJobType: () => void;
    onOpenCity: () => void;
    onOpenDistrict: () => void;
}

// Memoized: chỉ re-render khi callback thay đổi.
export const FilterContent: React.FC<Props> = React.memo((
    { onOpenIndustry, onOpenSalary, onOpenJobType, onOpenCity, onOpenDistrict },
) => {
    return (
        <MainFilterView
            onOpenIndustry={onOpenIndustry}
            onOpenSalary={onOpenSalary}
            onOpenJobType={onOpenJobType}
            onOpenCity={onOpenCity}
            onOpenDistrict={onOpenDistrict}
        />
    );
});

FilterContent.displayName = 'FilterContent';
