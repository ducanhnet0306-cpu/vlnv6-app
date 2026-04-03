export interface JobFilterItem {
  id: number;
  name: string;
}

export interface JobFilterResponse {
  url: string;
  sub_url: string;
  query: string;
  key: string;
  key_query: string;
  key_breadcrumb: string;
  filters: {
    subcategory_id: JobFilterValueItem;
    category_id: JobFilterValueItem;
  };
  breadcrumbs: BreadcrumbItem[];
  links: LinkItem[];
  seo: SEO | null;
  version: string;
}

interface JobFilterValueItem {
  id: number;
  value: string;
}

interface BreadcrumbItem {
  url: string;
  name: string;
}

interface SEO {
  id: number;
  hash: number;
  key: string;
}

export interface LinkItem {
  id: number;
  name: string;
  url: string;
  bc: number;
  icon_pos: IconPosition;
  hot?: boolean;        // Optional vì không phải item nào cũng có
  is_hot?: boolean;     // Optional vì không phải item nào cũng có
  total?: number;       // Optional vì không phải item nào cũng có
}

interface IconPosition {
  x: string;
  y: string;
}


// Type chính cho API response
export interface FilterApiResponse {
  key: number;
  ids: number[];
  filters: Record<string, FilterConfig>;
  fields: FieldMapping;
}

// Type cho cấu hình filter
export interface FilterConfig {
  group_name?: string;          // Optional: chỉ có ở một số filter
  parent?: number;              // Optional: filter cha nếu có
  is_all: boolean;
  suffix: string;
  label: string;
  field: string;
  inline: boolean;
  popup: boolean;
  input: FilterInputType;
  input_format?: string;        // Optional: chỉ có ở slider (currency)
  filter?: boolean;             // Optional: chỉ có ở một số filter
  step_necessary: number;
  dependents?: number[];        // Optional: filter phụ thuộc
  ds?: DataSource;              // Optional: nguồn dữ liệu dynamic
  items?: FilterListItem[];     // Optional: danh sách items cho list type
  ranges?: FilterRangeItem[];   // Optional: ranges cho slider type
  min?: number;                 // Optional: min cho slider
  max?: number;                 // Optional: max cho slider
}

// Type cho các loại input
export type FilterInputType = 'group' | 'list' | 'slider';

// Type cho nguồn dữ liệu
interface DataSource {
  code: string;
  api: boolean;
}

// Type cho item trong filter list
export interface FilterListItem {
  id: number;
  name: string;
}

// Type cho range trong slider
export interface FilterRangeItem {
  name: string;
  from: number;
  to: number;
}

// Type mapping field -> filter ID
export interface FieldMapping {
  city_id: number;
  district_id: number;
  subcategory_id: number;
  job_type: number;
  salary: number;
  contract_type: number;
  education: number;
  experience: number;
  sort: number;
}