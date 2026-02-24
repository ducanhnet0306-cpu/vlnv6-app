export interface FilterOption {
  id: string;
  label: string;
  selected?: boolean;
}

export interface FilterSection {
  title: string;
  options: FilterOption[];
  type: 'single' | 'multiple' | 'chips';
}

export interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApply?: (filters: any) => void;
}
