import { useQuery } from '@tanstack/react-query';
import { jobService, GetJobsParams } from '@/services/job-service';
import { jobFilterService } from '@/services/job-fillter-service';
import { JobDto, JobListItemDto } from '@/types/job-dto';
import { JobFilterResponse } from '@/types/job-filter-dto';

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

export const useGetJobFilters = () => {
  return useQuery({
    queryKey: ['job-filters'],
    queryFn: () => jobFilterService.getJobFilter<JobFilterResponse>(),
    // Cache dữ liệu filter lâu dài vì ít thay đổi
    staleTime: 24 * 60 * 60 * 1000, // 24 giờ
    gcTime: 7 * 24 * 60 * 60 * 1000, // 7 ngày
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });
};