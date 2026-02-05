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
}

export interface JobListItemDto {
  id: number;
  title: string;
  description: string;
  price: number;
  category_id: number;
  subcategory_id: number;
  images: string[];
  url: string;
  created_at: string;
  updated_at: string;
}

export interface CardProductType {
  id: string
  jobTitle: string
  companyName: string
  companyLogo: string
  salaryMin: number
  salaryMax: number
  jobCategory: string
  location: string
  benefits: string[]
  isHot?: boolean
  isUrgent?: boolean
  url: string
  phoneNumber: string
  postedTime: string
}
