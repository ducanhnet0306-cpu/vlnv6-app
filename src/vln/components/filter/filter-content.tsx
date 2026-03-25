import React from 'react';
import { ActiveView } from './hooks/use-filter-logic';
import { IndustryView } from './views/industry-view';
import { JobTypeView } from './views/job-type-view';
import { MainFilterView } from './views/main-filter-view';
import { SalaryView } from './views/salary-view';

interface Props {
    activeView: ActiveView;
    gender: string[];
    onOpenIndustry: () => void;
    onOpenSalary: () => void;
    onOpenJobType: () => void;
    onToggleGender: (option: string) => void;
}

// Memoized: chỉ re-render khi activeView hoặc callback thay đổi.
export const FilterContent: React.FC<Props> = React.memo(({
    activeView, gender, onOpenIndustry, onOpenSalary, onOpenJobType, onToggleGender,
}) => {
    if (activeView === 'industry') return <IndustryView />;
    if (activeView === 'salary') return <SalaryView />;
    if (activeView === 'jobType') return <JobTypeView />;

    return (
        <MainFilterView
            gender={gender}
            onOpenIndustry={onOpenIndustry}
            onOpenSalary={onOpenSalary}
            onOpenJobType={onOpenJobType}
            onToggleGender={onToggleGender}
        />
    );
});

FilterContent.displayName = 'FilterContent';
