export interface JobDto {
  id: number;
  title: string;
  description: string;
  price: number;
  category_id: number;
  subcategory_id: number;
  images: string[];
  url: string;
  body: string;
  created_at: string;
  updated_at: string;
  company_name?: string;
  company_logo?: string;
  salary?: string;
  location?: string;
  is_hot?: boolean;
  is_urgent?: boolean;
  is_partner?: boolean;
  labels?: string[];
}

export interface JobListItemDto {
  id: number;
  title: string;
  description: string;
  price: number;
  category_id?: number;
  subcategory_id?: number;
  category_ids?: number[];
  job_types?: number[];
  images: string[];
  url: string;
  created_at: string;
  updated_at: string;
  uniqueKey?: string;
  uniqueIndex?: number
  org_id: number;
  org_level: string | number;
  company_name?: string;
  company_image?: string;
  company_logo?: string;
  salary?: string;
  location?: string;
  is_hot?: boolean;
  is_urgent?: boolean;
  is_partner?: boolean;
  is_company?: boolean;
  service_id?: number;
  service_ids?: number[];
  display_service_ids?: number[];
  labels?: string[];
  icon_pos?: {
    x: string;
    y: string;
  };
}

export interface CardProductType {
  id: string;
  jobTitle: string;
  companyName: string;
  companyLogo: string | number;
  priceDisplay?: string;
  salaryMin: number;
  salaryMax: number;
  jobCategory: string;
  location: string;
  benefits: string[];
  isCompany?: boolean;
  isPartner?: boolean;
  serviceTypes?: number[];
  url: string;
  uniqueKey?: string;
  uniqueIndex?: number;
  phoneNumber: string;
  phoneDial?: string;
  postedTime: string;
}

// Type chính cho API response (chung cho cả 3 loại)
export interface JobListApiResponse {
  has_next: boolean;
  total: number;
  next_total: number;
  items: JobItem[];
}

// Type cho các đối tượng con
interface OrganizationInfo {
  id: number;
  is_partner: boolean;
  org_level: number;
}

interface IconPosition {
  x: string;
  y: string;
}

export interface JobItem {
  // Các trường chung
  site_id?: number;
  id: number;
  user_id: number;
  city_id: number;
  district_id: number;
  category_id?: number;
  subcategory_id?: number;
  category_ids?: number[];
  is_company?: boolean;
  job_types: number[];
  title: string;
  covers: string[];
  total_images: number;
  price: number;
  price_display: string;
  url: string;
  uniqueKey?: string;
  uniqueIndex?: number;
  service_id: number;
  service_ids?: number[];
  publish_at: string;
  publish_display: string;
  service_end: string;
  location: string;
  company_name?: string;
  company_image?: string;
  is_partner?: boolean;
  org_id?: number;
  org_level?: number;
  experience?: number;
  benefits?: string[];
  sort: number;
  job_sort: number;
  is_expired: boolean;
  phone?: string;
  phone_display?: string;
  allow_apply?: boolean;
  icon_pos?: IconPosition;
  is_job_delete?: boolean;

  // Các trường của featured jobs
  org?: OrganizationInfo;
}

// type cho trang detail job
export interface JobPostDetailDto {
  id: number
  category_id: number
  subcategory_id: number
  city_id: number
  district_id: number
  ward_id: number
  url: string
  title: string
  body: string
  address: string
  phone_display: string
  phone_enc: string
  contact_name: string
  covers: string[]
  images: Array<{
    id: number
    url: string
    thumb_url: string
  }>
  total_images: number
  has_video: boolean
  price: number
  price_display: string
  property_type: number
  property_subtype: number
  street_id: number
  project_id: number
  publish: boolean
  publish_at: string
  publish_display: string
  updated: string
  service_id: number
  service_ids: number[]
  service_display: string
  service_end: string
  service_end_display: string
  service_start: string
  service_start_display: string
  is_expired: boolean
  user_id: number
  is_anonymous: boolean
  location: string
  is_recruiters: boolean
  is_job: boolean
  is_chat: boolean
  is_chat_off: boolean
  is_company: boolean
  job_types: number[]
  job_posting: boolean
  job_contract_type_name: string
  job_min_salary: number
  job_max_salary: number
  job_salary_type_name: string
  address_region: string
  postal_code: string
  job_has_experience: boolean
  job_experience_name: string
  job_education_name: string
  job_company_name: string
  job_benefits: string
  job_submission_expired: string
  is_verify: boolean
  is_outdate: boolean
  allow_apply: boolean
  job_url: string
  job_gender: number
  job_education: number
  job_contract_type: number
  job_experience: number
  job_salary_type: number
  job_min_age: number
  job_max_age: number
  benefits_display: string[]
  is_job_delete: boolean
  expired_over_30d: boolean
  attributes: any[]
  parameters: Array<{
    label: string
    value: string
    icon: string
    group: boolean
    pos: {
      x: string
      y: string
    }
    url?: string
  }>
  suggests: Array<{
    name: string
    url: string
  }>
  breadcrumbs: Array<{
    url: string
    name: string
    loc?: string
  }>
  merge_address: string
  contact: {
    message: boolean
  }
  chat: {
    is_desktop: boolean
    is_mobile: boolean
  }
  quote: {
    id: number
    content: string
    url: string
  }
  seo_meta: {
    id: number
    title: string
    head_title: string
    keyword: string
    description: string
    footer: string
    canonical: string
    is_view_more: boolean
  }
  organization: {
    id: number
    tax_code: string
    industry_ids: number[]
    org_size: number
    name: string
    address: string
    logo: string
    is_partner: boolean
    org_level: number
  }
}

// Type việc làm hot - gợi ý ở trang tìm kiếm
export type JobSuggests = {
  id: number;
  name: string;
  url: string;
  hash_url: string;
  filter: {
    id: number;
    category_id: number;
    city_id: number;
    district_id: number;
    refer_type_id: number;
    refer_id: number;
    url: string;
    hash_url: string;
  };
};