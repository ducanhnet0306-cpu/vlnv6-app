import { JobListItemDto } from '@/types/job-dto';
import { SERVICE_ADDON, getDisplayServiceTypes } from '@/constants/service-display';

export const normalizeJob = (item: any): JobListItemDto => {
  const getId = () => Number(item.id ?? item.classified_id ?? item.code ?? 0);

  const getTitle = () => item.title ?? item.name ?? '';

  const getCreatedAt = () =>
    item.publish_at ??
    item.created_at ??
    item.createdAt ??
    item.published_at ??
    item.publish_time ??
    item.updated_at ??
    new Date().toISOString();

  const getUpdatedAt = () =>
    item.updated_at ?? item.updatedAt ?? item.modified_at ?? item.created_at ?? new Date().toISOString();

  const getCompanyImage = () => {
    const logo =
      item.company_image ??
      item.company_logo ??
      item.companyLogo ??
      item.org_logo ??
      item.organization_logo ??
      item.enterprise_logo ??
      '';

    if (!logo) return '';
    if (typeof logo === 'string' && logo.startsWith('http')) return logo;
    return `${process.env.EXPO_PUBLIC_API_URL || ''}${logo}`;
  };

  const getImages = () => {
    let rawImages: any[] = [];

    if (Array.isArray(item.images)) rawImages = item.images;
    else if (Array.isArray(item.covers)) rawImages = item.covers;
    else if (item.cover) rawImages = [item.cover];
    else if (item.image) rawImages = [item.image];
    else if (item.media_url) rawImages = [item.media_url];

    return rawImages.map((img: string) => {
      if (!img || typeof img !== 'string') return img;
      if (img.startsWith('http')) return img;
      return `${process.env.EXPO_PUBLIC_API_URL || ''}${img}`;
    });
  };

  const getCompanyName = () =>
    item.company_name ??
    item.companyName ??
    item.org_name ??
    item.organization_name ??
    item.enterprise_name ??
    '';

  const getSalary = () =>
    item.salary ??
    item.salary_text ??
    item.price_text ??
    item.price_display ??
    item.priceShow ??
    '';

  const getLocation = () =>
    item.location ??
    item.address ??
    item.city_name ??
    item.city ??
    item.province_name ??
    item.province ??
    item.district_name ??
    item.district ??
    '';

  const labels = Array.isArray(item.labels) ? item.labels : [];
  const companyImage = getCompanyImage();

  const rawServiceIds: unknown[] = Array.isArray(item.service_ids)
    ? item.service_ids
    : item.service_id
      ? [item.service_id]
      : [];
  const serviceIds = rawServiceIds
    .map((value: unknown) => Number(value))
    .filter((value: number) => Number.isFinite(value));
  const serviceIdCandidate = Number(item.service_id);
  const serviceId = Number.isFinite(serviceIdCandidate) ? serviceIdCandidate : undefined;
  const displayServiceIds = getDisplayServiceTypes(serviceId, serviceIds);

  const isUrgent = serviceIds.includes(SERVICE_ADDON.URGENT);
  const isHot = serviceIds.includes(SERVICE_ADDON.HOT);
  const isCompany = item.is_company ?? item.isCompany ?? undefined;
  const isPartner = item.is_partner ?? item.org?.is_partner ?? undefined;
  const iconPosSource = item.icon_pos ?? item.iconPos ?? item.icon_position;
  const iconPos =
    iconPosSource && iconPosSource.x != null && iconPosSource.y != null
      ? {
        x: String(iconPosSource.x),
        y: String(iconPosSource.y),
      }
      : undefined;

  return {
    id: getId(),
    title: getTitle(),
    description: item.description ?? item.body ?? '',
    price: Number(item.price ?? 0),
    category_id: Number(item.category_id ?? item.categoryId ?? 0),
    subcategory_id: Number(item.subcategory_id ?? item.sub_category_id ?? item.subcategoryId ?? 0),
    category_ids: Array.isArray(item.category_ids) ? item.category_ids : undefined,
    job_types: Array.isArray(item.job_types) ? item.job_types : undefined,
    images: getImages(),
    url: item.url ?? item.slug ?? item.path ?? '',
    created_at: getCreatedAt(),
    updated_at: getUpdatedAt(),
    company_name: getCompanyName(),
    org_id: Number(item.org_id ?? item.organization_id ?? item.enterprise_id ?? 0),
    org_level: item.org_level ?? item.organization_level ?? item.enterprise_level ?? undefined,
    company_image: companyImage,
    company_logo: companyImage,
    salary: getSalary(),
    location: getLocation(),
    is_hot: isHot,
    is_urgent: isUrgent,
    is_partner: typeof isPartner === 'boolean' ? isPartner : Boolean(item.is_partner),
    is_company: typeof isCompany === 'boolean' ? isCompany : undefined,
    service_id: serviceId,
    service_ids: serviceIds,
    display_service_ids: displayServiceIds,
    labels,
    icon_pos: iconPos,
  };
};

