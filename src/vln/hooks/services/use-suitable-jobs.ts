import { SUITABLE_PAGE_SIZE } from '@/components/listing/job-list';
import { GetJobsParams, jobService } from '@/services/job-service';
import { JobItem, JobListApiResponse } from '@/types/job-dto';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';

interface UseSuitableJobsOptions {
    filterParams: GetJobsParams;
    hasFilterParams: boolean;
    listingPagingDefaults: GetJobsParams;
    enabled?: boolean;
}

export function useSuitableJobs({
    filterParams,
    hasFilterParams,
    listingPagingDefaults,
    enabled = true,
}: UseSuitableJobsOptions) {
    const [currentPage, setCurrentPage] = useState(0);

    // Dùng JSON.stringify để so sánh nội dung thay vì reference — tránh reset trang khi re-render không đổi filter
    const filterParamsStr = useMemo(() => JSON.stringify(filterParams), [filterParams]);

    // Reset về trang đầu chỉ khi nội dung filter thực sự thay đổi
    useEffect(() => {
        setCurrentPage(0);
    }, [filterParamsStr]);

    const queryKey = useMemo(
        () => ['suitable-jobs', filterParamsStr, hasFilterParams, currentPage],
        [filterParamsStr, hasFilterParams, currentPage]
    );

    const queryFn = async () => {
        const apiParams: GetJobsParams = {
            ...listingPagingDefaults,
            ...(hasFilterParams ? filterParams : {}),
            offset: currentPage * SUITABLE_PAGE_SIZE,
            limit: SUITABLE_PAGE_SIZE,
        };
        const resp = await jobService.getRecommendedByCVJobs<JobListApiResponse>({});
        if (!resp) return { items: [] as JobItem[], total: 0 };
        return { items: resp.items ?? [], total: resp.total ?? 0 };
    };

    const { data, isLoading, isFetching, isError, refetch } = useQuery<any>({
        queryKey,
        queryFn,
        enabled,
    });

    const items: JobItem[] = (data as any)?.items ?? [];
    const total: number = (data as any)?.total ?? 0;
    const totalPages = Math.max(1, Math.ceil(total / SUITABLE_PAGE_SIZE));

    return {
        items,
        total,
        isLoading,
        isFetching,
        isError,
        refetch,
        currentPage,
        setCurrentPage,
        totalPages,
    };
}
