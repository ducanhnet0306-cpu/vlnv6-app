export interface ApiBanner {
  id: number;
  code?: string;
  name?: string;
  title: string;
  url?: string;
  ga_category?: string;
  ga_action?: string;
  no_follow?: boolean;
  target_blank?: boolean;
  media_type?: string;
  media_url?: string; // Main image URL
  media_tablet_url?: string;
  media_mobile_url?: string;
  // Legacy fields for compatibility
  image?: string;
  image_mobile?: string;
  target?: '_blank' | '_self';
  position?: number;
  is_active?: boolean;
}

export type BannerDto = ApiBanner;
