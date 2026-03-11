import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { PAGINATION } from '@/constants/api';
import { jobService, GetJobFeedParams, GetJobsParams, GetTopAdsParams } from '@/services/job-service';
import { JobListApiResponse, JobItem, JobPostDetailDto } from '@/types/job-dto';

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

const getNextOffset = (
  params: { offset?: number; limit?: number },
  pages: Array<{ items?: Array<unknown> } | null | undefined>
) => {
  const baseOffset = params.offset ?? 0;
  const loaded = pages.reduce((sum, page) => sum + (page?.items?.length || 0), 0);
  return baseOffset + loaded;
};

export const useInfiniteJobs = (params: GetJobsParams, enabled = true) => {
  const limit = params.limit ?? PAGINATION.LISTING_FEED_LIMIT;

  return useInfiniteQuery({
    queryKey: ['jobs-infinite', params],
    initialPageParam: params.offset ?? 0,
    enabled,
    queryFn: ({ pageParam }) => jobService.getJobs<GetJobsResponse>({
      ...params,
      offset: pageParam as number
    }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage) return undefined;

      const total = typeof lastPage.total === 'number' ? lastPage.total : null;
      const loaded = allPages.reduce((sum, page) => sum + (page?.items?.length || 0), 0);
      const lastCount = lastPage.items?.length || 0;

      if (total !== null) {
        return loaded < total ? getNextOffset(params, allPages) : undefined;
      }

      return lastCount >= limit ? getNextOffset(params, allPages) : undefined;
    },
    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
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

export const useGetBestJobs = (params: GetJobsParams, enabled = true) => {
  return useQuery({
    queryKey: ['jobs-best', params],
    queryFn: () => jobService.getBestJobs<JobListApiResponse>({ ...params, is_best: true, is_best_homepage: true }),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    placeholderData: (previousData) => previousData,
  });
};

export const useInfiniteLatestJobs = (params: GetJobFeedParams, enabled = true) => {
  const limit = params.limit ?? PAGINATION.LISTING_FEED_LIMIT;

  return useInfiniteQuery({
    queryKey: ['jobs-latest-infinite', params],
    initialPageParam: params.offset ?? 0,
    enabled,
    queryFn: ({ pageParam }) => jobService.getLatestJobs<JobListApiResponse>({
      ...params,
      offset: pageParam as number
    }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage) return undefined;

      const lastCount = lastPage.items?.length || 0;
      if (lastPage.has_next) {
        return getNextOffset(params, allPages);
      }

      return lastCount >= limit ? getNextOffset(params, allPages) : undefined;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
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

export const useInfiniteEnterpriseJobs = (params: GetJobFeedParams, enabled = true) => {
  const limit = params.limit ?? PAGINATION.LISTING_FEED_LIMIT;

  return useInfiniteQuery({
    queryKey: ['jobs-enterprise-infinite', params],
    initialPageParam: params.offset ?? 0,
    enabled,
    queryFn: ({ pageParam }) => jobService.getEnterpriseJobs<JobListApiResponse>({
      ...params,
      offset: pageParam as number
    }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage) return undefined;

      const lastCount = lastPage.items?.length || 0;
      if (lastPage.has_next) {
        return getNextOffset(params, allPages);
      }

      return lastCount >= limit ? getNextOffset(params, allPages) : undefined;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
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

export const useInfiniteTopAdsJobs = (params: GetTopAdsParams, enabled = true) => {
  const limit = params.limit ?? PAGINATION.LISTING_FEED_LIMIT;

  return useInfiniteQuery({
    queryKey: ['jobs-topads-infinite', params],
    initialPageParam: params.offset ?? 0,
    enabled,
    queryFn: ({ pageParam }) => jobService.getTopAdsJobs<JobListApiResponse>({
      ...params,
      offset: pageParam as number
    }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage) return undefined;

      const lastCount = lastPage.items?.length || 0;
      if (lastPage.has_next) {
        return getNextOffset(params, allPages);
      }

      return lastCount >= limit ? getNextOffset(params, allPages) : undefined;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });
};


