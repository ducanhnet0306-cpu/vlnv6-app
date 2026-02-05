import { useQuery } from '@tanstack/react-query';
import { jobService, GetJobsParams, GetLatestJobsParams } from '@/services/job-service';
import { JobDto, JobListItemDto } from '@/types/job-dto';

export type GetJobsResponse = {
  items: JobListItemDto[];
  total: number;
}

export const useGetJobs = (params: GetJobsParams) => {
  return useQuery({
    queryKey: ['jobs', params],
    queryFn: () => jobService.getJobs<GetJobsResponse>(params),
  });
};

export const useGetJob = (id: string) => {
  return useQuery({
    queryKey: ['jobs-detail', id],
    queryFn: () => jobService.getJobById<JobDto>(id),
  });
};

export const useGetLatestJobs = (params?: GetLatestJobsParams) => {
  return useQuery<any, Error, JobListItemDto[]>({
    queryKey: ['jobs-latest', params],
    queryFn: () => jobService.getLatestJobs<any>(params),
    select: (data: any) => {
        const list = (() => {
          if (Array.isArray(data)) return data;
          if (data?.items && Array.isArray(data.items)) return data.items;
          if (data?.data && Array.isArray(data.data)) return data.data;
          if (data?.data?.items && Array.isArray(data.data.items)) return data.data.items;
          return [];
        })();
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
          const getCompanyLogo = () =>
            item.company_logo ??
            item.companyLogo ??
            item.org_logo ??
            item.organization_logo ??
            item.enterprise_logo ??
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
            is_partner: Boolean(item.is_partner),
            labels,
          };
        };
        return list.map(normalize);
    }
  });
};
