import { useQuery } from '@tanstack/react-query';
import { locationService } from '@/services/location-service';
import { LocationResponse } from '@/types/location-dto';

export const useGetLocations = () => {
    return useQuery({
        queryKey: ['locations'],
        queryFn: () => locationService.getLocations<LocationResponse>(),
        // Cache dữ liệu tỉnh thành lâu dài vì ít thay đổi
        staleTime: 24 * 60 * 60 * 1000, // 24 giờ - dữ liệu được coi là fresh trong 24h
        gcTime: 7 * 24 * 60 * 60 * 1000, // 7 ngày - giữ trong cache 7 ngày
        refetchOnWindowFocus: false, // Không refetch khi focus lại window
        refetchOnMount: false, // Không refetch khi component mount lại nếu đã có cache
        refetchOnReconnect: false, // Không refetch khi reconnect internet
    });
};

