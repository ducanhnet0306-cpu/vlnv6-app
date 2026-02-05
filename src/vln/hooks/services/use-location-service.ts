import { useQuery } from '@tanstack/react-query';
import { locationService } from '@/services/location-service';
import { LocationResponse } from '@/types/location-dto';

export const useGetLocations = () => {
    return useQuery({
        queryKey: ['locations'],
        queryFn: () => locationService.getLocations<LocationResponse>(),
    });
};

