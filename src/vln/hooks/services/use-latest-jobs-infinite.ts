import { useInfiniteQuery } from '@tanstack/react-query';
import { jobService } from '@/services/job-service';
import { JobListItemDto } from '@/types/job-dto';
import { PAGINATION, DEFAULT_CATEGORY_ID, DEFAULT_SUBCATEGORY_ID } from '@/constants/api';

export const useGetLatestJobsInfinite = (limit: number = PAGINATION.HOME_NEW_JOBS_LIMIT) => {
  return useInfiniteQuery({
    queryKey: ['jobs-latest-infinite', limit],
    queryFn: async ({ pageParam = 0 }) => {
      const data = await jobService.getLatestJobs<any>({
        limit,
        offset: pageParam,
        category_id: DEFAULT_CATEGORY_ID,
        subcategory_id: DEFAULT_SUBCATEGORY_ID,
      });
      return data ?? { items: [], total: 0, data: [], pages: [] };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      // Calculate current total items loaded
      const currentTotal = allPages.reduce((acc, page) => {
        if (Array.isArray(page)) return acc + page.length;
        if (page?.items && Array.isArray(page.items)) return acc + page.items.length;
        if (page?.data && Array.isArray(page.data)) return acc + page.data.length;
        return acc;
      }, 0);

      // Get total items from API response if available
      const total = lastPage?.total || lastPage?.data?.total || 0;
      
      // If we have loaded all items, return undefined to stop
      if (currentTotal >= total && total > 0) return undefined;
      
      // Otherwise return next offset
      return currentTotal;
    },
    select: (data) => {
        if (!data) {
          return { pages: [], pageParams: [], items: [] };
        }
        const normalizeUrl = (raw: string) => {
          if (!raw) return '';
          if (/^https?:\/\//i.test(raw)) return raw;
          return `${process.env.EXPO_PUBLIC_API_URL || ''}${raw}`;
        };
        const normalize = (item: any): JobListItemDto => {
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
          const getImages = () => {
            if (Array.isArray(item.images)) return item.images;
            if (Array.isArray(item.covers)) return item.covers;
            if (item.cover) return [item.cover];
            if (item.image) return [item.image];
            if (item.media_url) return [item.media_url];
            return [];
          };
          const getCompanyName = () =>
            item.company_name ??
            item.companyName ??
            item.org_name ??
            item.organization_name ??
            item.enterprise_name ??
            '';
          const getCompanyImage = () =>
            item.company_image ??
            item.companyImage ??
            item.company_logo ??
            item.companyLogo ??
            item.org_logo ??
            item.organization_logo ??
            item.enterprise_logo ??
            '';
          const getCompanyLogo = () =>
            normalizeUrl(getCompanyImage());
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
            images: getImages().map((img: string) => normalizeUrl(typeof img === 'string' ? img : '')),
            url: item.url ?? item.slug ?? item.path ?? '',
            created_at: getCreatedAt(),
            updated_at: getUpdatedAt(),
            company_name: getCompanyName(),
            company_image: normalizeUrl(getCompanyImage()),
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

        const pages = Array.isArray((data as any).pages) ? (data as any).pages : [data] as Array<any>;
        const allItems = pages.flatMap((page: any) => {
            if (Array.isArray(page)) return page;
            if (page?.items && Array.isArray(page.items)) return page.items;
            if (page?.data && Array.isArray(page.data)) return page.data;
            return [];
        });

        return {
            pages,
            pageParams: (data as any).pageParams ?? [],
            items: allItems.map(normalize)
        };
    }
  });
};
