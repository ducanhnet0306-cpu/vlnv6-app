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

// ─── Applied Filters ──────────────────────────────────────────────────────────

export interface RecentKeyword {
  keyword: string;
  industry?: string | null;
  location?: AppliedFilters['location'];
}

export interface AppliedFilters {
  industry?: string | null;
  salary?: string | null;
  salarySelectedRange?: string | null;
  salaryMinInput?: string;
  salaryMaxInput?: string;
  jobType?: string | null;
  educationLevel?: string | null;
  experience?: string | null;
  keyword?: string | null;
  gender?: number | null;
  location: {
    province: { id: number | null; name: string } | null;
    district: { id: number | null; name: string } | null;
    ward: { id: number | null; name: string } | null;
  } | null;
  locationLabel?: string | null;
}
