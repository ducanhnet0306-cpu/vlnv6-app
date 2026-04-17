import { useQuery, useQueryClient } from '@tanstack/react-query';
import { commonConfigService } from '@/services/common-config-service';
import { CommonConfigResponse } from '@/types/common-config';

export const useGetCommonConfig = () => {
    const queryClient = useQueryClient();
    return useQuery({
        queryKey: ['commonConfig'],
        queryFn: () => commonConfigService.getCommonConfig<CommonConfigResponse>(),
        // Tái sử dụng dữ liệu đã có trong bộ nhớ không null khi khởi động lần đầu
        placeholderData: () => queryClient.getQueryData<CommonConfigResponse>(['commonConfig']),
        // Cache dữ liệu cấu hình chung lâu dài vì ít thay đổi
        staleTime: 24 * 60 * 60 * 1000, // 24 giờ - dữ liệu được coi là fresh trong 24h
        gcTime: 7 * 24 * 60 * 60 * 1000, // 7 ngày - giữ trong cache 7 ngày
        refetchOnWindowFocus: false, // Không refetch khi focus lại window
        refetchOnMount: false, // Không refetch khi component mount lại nếu đã có cache
        refetchOnReconnect: false, // Không refetch khi reconnect internet
        notifyOnChangeProps: ['data'],
    });
};
