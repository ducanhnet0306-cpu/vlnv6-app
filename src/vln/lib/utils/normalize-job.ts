import { JobListItemDto } from '@/types/job-dto';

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

  const getCompanyLogo = () => {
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

  const serviceIds = Array.isArray(item.service_ids)
    ? item.service_ids
    : item.service_id
      ? [item.service_id]
      : [];

  const isUrgent = serviceIds.includes(7008) || serviceIds.includes(8) || Boolean(item.is_urgent ?? item.urgent);
  const isHot = serviceIds.includes(7016) || Boolean(item.is_hot ?? item.hot);
  const isCompany = item.is_company ?? item.isCompany ?? undefined;
  const isPartner = item.is_partner ?? item.org?.is_partner ?? undefined;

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
    company_logo: getCompanyLogo(),
    salary: getSalary(),
    location: getLocation(),
    is_hot: isHot || labels.includes('hot'),
    is_urgent: isUrgent || labels.includes('urgent'),
    is_partner: typeof isPartner === 'boolean' ? isPartner : Boolean(item.is_partner),
    is_company: typeof isCompany === 'boolean' ? isCompany : undefined,
    service_id: typeof item.service_id === 'number' ? item.service_id : undefined,
    service_ids: serviceIds,
    labels,
  };
};

