import { useQuery } from '@tanstack/react-query';
import { jobService, GetJobsParams } from '@/services/job-service';
import { JobDto, JobListItemDto, JobPostDetailDto } from '@/types/job-dto';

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
    queryFn: () => jobService.getJobById<JobPostDetailDto>(id),
  });
};