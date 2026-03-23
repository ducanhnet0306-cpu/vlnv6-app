import { SUITABLE_PAGE_SIZE } from '@/components/listing/job-list';
import { DEFAULT_CATEGORY_ID, DEFAULT_SUBCATEGORY_ID } from '@/constants/api';
import { GetJobsParams, jobService } from '@/services/job-service';
import { useAuthStore } from '@/store/use-auth-store';
import { JobItem, JobListApiResponse } from '@/types/job-dto';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';

interface UseSuitableJobsOptions {
    enabled?: boolean;
}

export function useSuitableJobs({ enabled = true }: UseSuitableJobsOptions = {}) {
    const token = useAuthStore((s) => s.token);

    const [currentPage, setCurrentPage] = useState(0);

    // suitable-jobs API dùng user profile server-side nên không cần filterParams trong queryKey
    const queryKey = useMemo(
        () => ['suitable-jobs', token, currentPage],
        [token, currentPage]
    );

    const queryFn = async (): Promise<{ items: JobItem[]; total: number }> => {
        if (!token) return { items: [], total: 0 };
        const params: GetJobsParams = {
            is_listing: true,
            category_id: DEFAULT_CATEGORY_ID,
            subcategory_id: DEFAULT_SUBCATEGORY_ID,
        };
        const resp = await jobService.getSuitableJobs<JobListApiResponse>(params, token);
        if (!resp) return { items: [], total: 0 };
        const items = resp.items ?? [];
        return { items, total: resp.total ?? items.length };
    };

    const { data, isLoading, isFetching, isError, refetch } = useQuery({
        queryKey,
        queryFn,
        enabled: enabled && !!token,
        staleTime: 5 * 60 * 1000,
        gcTime: 30 * 60 * 1000,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
    });

    const items = data?.items ?? [];
    const total = data?.total ?? 0;
    const totalPages = Math.max(1, Math.ceil(total / SUITABLE_PAGE_SIZE));

    return { items, total, isLoading, isFetching, isError, refetch, currentPage, setCurrentPage, totalPages };
}
