export interface QuickLinkDto {
  id: number;
  name: string;
  slug?: string;
  url?: string;
  icon?: string;
  image?: string;
  total?: number;
  job_count?: number;
  is_hot?: boolean;
  hot?: boolean;
  icon_pos?: {
    x: string;
    y: string;
  };
  bc?: number;
}

export interface FilterValueDto {
  id: number;
  value: string | number;
  label: string;
  count?: number; // Job count
}

export interface FilterValuesResponse {
  links?: QuickLinkDto[];
  categories?: any[];
  locations?: any[];
  salaries?: any[];
}

export interface FilterConfigResponse {
  filters: {
    name: string;
    values: FilterValueDto[];
  }[];
}
