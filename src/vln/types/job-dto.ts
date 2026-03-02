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
  category_id: number;
  subcategory_id: number;
  category_ids?: number[];
  job_types?: number[];
  images: string[];
  url: string;
  created_at: string;
  updated_at: string;
  uniqueKey?: string;
  uniqueIndex?: number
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
  labels?: string[];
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
  category_id: number;
  subcategory_id: number;
  category_ids: number[];
  is_company?: boolean;
  job_types: number[];
  title: string;
  covers: string[];
  total_images: number;
  price: number;
  price_display: string;
  url: string;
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


