import { useQuery } from '@tanstack/react-query';
import { jobService, GetJobsParams } from '@/services/job-service';
import { JobItem, JobPostDetailDto, JobSuggests } from '@/types/job-dto';

export type GetJobsResponse = {
  items: JobItem[];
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
    queryFn: () => jobService.getJobById<JobPostDetailDto>(id),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    notifyOnChangeProps: ['data', 'isLoading', 'isError'],
  });
};

export const useGetSuggestsJobs = (params: GetJobsParams, enabled = true) => {
  return useQuery({
    queryKey: ['jobs-suggests', params],
    queryFn: () => jobService.getSuggestsJobs<JobSuggests[]>(params),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });
};



