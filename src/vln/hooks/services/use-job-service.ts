import { useQuery } from '@tanstack/react-query';
import { jobService, GetJobFeedParams, GetJobsParams, GetTopAdsParams } from '@/services/job-service';
import { JobDto, JobListApiResponse, JobListItemDto } from '@/types/job-dto';

export type GetJobsResponse = {
  items: JobListItemDto[];
  total: number;
}

export const useGetJobs = (params: GetJobsParams) => {
  return useQuery({
    queryKey: ['jobs', params],
    queryFn: () => jobService.getJobs<GetJobsResponse>(params),
    staleTime: 60 * 1000, // 1 minute
    gcTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });
};

export const useGetJob = (id: string) => {
  return useQuery({
    queryKey: ['jobs-detail', id],
    queryFn: () => jobService.getJobById<JobDto>(id),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });
};

export const useGetLatestJobs = (params: GetJobFeedParams, enabled = true) => {
  return useQuery({
    queryKey: ['jobs-latest', params],
    queryFn: () => jobService.getLatestJobs<JobListApiResponse>(params),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    placeholderData: (previousData) => previousData,
  });
};

export const useGetEnterpriseJobs = (params: GetJobFeedParams, enabled = true) => {
  return useQuery({
    queryKey: ['jobs-enterprise', params],
    queryFn: () => jobService.getEnterpriseJobs<JobListApiResponse>(params),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    placeholderData: (previousData) => previousData,
  });
};

export const useGetTopAdsJobs = (params: GetTopAdsParams, enabled = true) => {
  return useQuery({
    queryKey: ['jobs-topads', params],
    queryFn: () => jobService.getTopAdsJobs<JobListApiResponse>(params),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    placeholderData: (previousData) => previousData,
  });
};

