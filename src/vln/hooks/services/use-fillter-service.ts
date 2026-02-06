import { useQuery } from '@tanstack/react-query';
import { jobFilterService } from '@/services/job-fillter-service';
import { FilterApiResponse, JobFilterResponse } from '@/types/job-filter-dto';

// Lấy dữ liệu ngành nghề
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

// Lấy dữ lương, trình độ, kinh nghiệm, loại hình làm việc... để hiển thị filter options
export const useGetJobFilterConfig = () => {
    return useQuery({
        queryKey: ['job-filters-config'],
        queryFn: () => jobFilterService.getJobFilterConfig<FilterApiResponse>(),
        staleTime: 24 * 60 * 60 * 1000, // 24 giờ
        gcTime: 7 * 24 * 60 * 60 * 1000, // 7 ngày
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
    });
};