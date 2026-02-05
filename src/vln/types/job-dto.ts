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
  company_name?: string;
  company_logo?: string;
  salary?: string;
  location?: string;
  is_hot?: boolean;
  is_urgent?: boolean;
  is_partner?: boolean;
  labels?: string[]; // e.g. ["hot", "urgent"]
}
