import { useQuery } from '@tanstack/react-query';
import { bannerService } from '@/services/banner-service';
import { BannerDto } from '@/types/banner-dto';

export const useGetBanners = (code: string) => {
  return useQuery<any, Error, BannerDto[]>({
    queryKey: ['banners', code],
    queryFn: () => bannerService.getBanners<any>(code),
    select: (data: any) => {
        if (Array.isArray(data)) return data;
        if (data?.data && Array.isArray(data.data)) return data.data;
        if (data?.items && Array.isArray(data.items)) return data.items;
        return [];
    },
    staleTime: 30 * 60 * 1000,
    gcTime: 2 * 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  });
};
