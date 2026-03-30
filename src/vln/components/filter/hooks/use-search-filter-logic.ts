import { useCallback, useMemo, useReducer } from 'react';
import { LayoutAnimation, Platform, UIManager } from 'react-native';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

// ─── Types ────────────────────────────────────────────────────────────────────

/** Which level of the location picker is currently open (null = closed). */
export type LocationLevel = 'province' | 'district' | null;
export type ExpandedSection = 'keyword' | 'location' | 'industry';

export interface LocationItem {
    id: number;
    name: string;
}

export interface SearchFormState {
    keyword: string;
    province: LocationItem | null;
    district: LocationItem | null;
    industry: string | null;
}

export interface SearchAppliedFilters {
    keyword: string | null;
    province: LocationItem | null;
    district: LocationItem | null;
    locationLabel: string | null;
    industry: string | null;
}

// ─── Reducer ──────────────────────────────────────────────────────────────────

type SearchFormAction =
    | { type: 'SET_KEYWORD'; payload: string }
    | { type: 'SET_PROVINCE'; payload: LocationItem | null }
    | { type: 'SET_DISTRICT'; payload: LocationItem | null }
    | { type: 'SET_INDUSTRY'; payload: string | null }
    | { type: 'RESET' };

const INITIAL_FORM: SearchFormState = {
    keyword: '',
    province: null,
    district: null,
    industry: null,
};

function formReducer(state: SearchFormState, action: SearchFormAction): SearchFormState {
    switch (action.type) {
        case 'SET_KEYWORD':
            return { ...state, keyword: action.payload };
        case 'SET_PROVINCE':
            // Reset cascade: changing province clears district
            return { ...state, province: action.payload, district: null };
        case 'SET_DISTRICT':
            return { ...state, district: action.payload };
        case 'SET_INDUSTRY':
            return { ...state, industry: action.payload };
        case 'RESET':
            return INITIAL_FORM;
        default:
            return state;
    }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

interface UseSearchFilterLogicProps {
    onClose: () => void;
    onApply?: (filters: SearchAppliedFilters) => void;
}

export function useSearchFilterLogic({ onClose, onApply }: UseSearchFilterLogicProps) {
    const [activeLevel, dispatchLevel] = useReducer(
        (_: LocationLevel, next: LocationLevel) => next,
        null,
    );
    const [expandedSection, dispatchExpanded] = useReducer(
        (_: ExpandedSection, next: ExpandedSection) => next,
        'keyword',  // default: keyword section open
    );
    const [form, dispatch] = useReducer(formReducer, INITIAL_FORM);

    // Derived: human-readable location label – memoized, only recalculates
    // when location fields change.
    const locationLabel = useMemo<string | null>(() => {
        if (!form.province) return null;
        const parts: string[] = [];
        if (form.district) parts.push(form.district.name);
        parts.push(form.province.name);
        return parts.join(', ');
    }, [form.province, form.district]);

    // ── Location level picker ─────────────────────────────────────────────────

    const setActiveLevel = useCallback((level: LocationLevel) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        dispatchLevel(level);
    }, []);

    // ── Section switcher — single accordion state ─────────────────────────────

    const setSection = useCallback((section: ExpandedSection) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        dispatchExpanded(section);
    }, []);

    // ── Form setters (stable refs, no inline object creation) ────────────────

    const setKeyword = useCallback(
        (v: string) => dispatch({ type: 'SET_KEYWORD', payload: v }),
        [],
    );

    // Province → auto-advance to district (or close picker if "Toàn quốc" selected)
    const handleSelectProvince = useCallback((item: LocationItem | null) => {
        dispatch({ type: 'SET_PROVINCE', payload: item });
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        dispatchLevel(item === null ? null : 'district');
    }, []);

    // District → close picker after selection
    const handleSelectDistrict = useCallback((item: LocationItem | null) => {
        dispatch({ type: 'SET_DISTRICT', payload: item });
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        dispatchLevel(null);
    }, []);

    const handleSelectIndustry = useCallback((item: string | null) => {
        dispatch({ type: 'SET_INDUSTRY', payload: item });
        // Industry is now selected inline — no view navigation needed
    }, []);

    // ── Apply / Reset ─────────────────────────────────────────────────────────

    const handleApply = useCallback(() => {
        onApply?.({
            keyword: form.keyword.trim() || null,
            province: form.province,
            district: form.district,
            locationLabel,
            industry: form.industry,
        });
        onClose();
    }, [form, locationLabel, onApply, onClose]);

    const handleReset = useCallback(() => {
        dispatch({ type: 'RESET' });
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        dispatchExpanded('keyword');
        dispatchLevel(null);
    }, []);

    // Hardware back / swipe: collapse picker first, then close modal
    const handleRequestClose = useCallback(() => {
        if (activeLevel !== null) {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            dispatchLevel(null);
        } else {
            onClose();
        }
    }, [activeLevel, onClose]);

    return {
        activeLevel,
        expandedSection,
        form,
        locationLabel,
        setActiveLevel,
        setSection,
        setKeyword,
        handleSelectProvince,
        handleSelectDistrict,
        handleSelectIndustry,
        handleApply,
        handleReset,
        handleRequestClose,
    };
}
