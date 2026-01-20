import { QueryClient } from '@tanstack/react-query';

const ONE_HOUR = 1000 * 60 * 60;

export const createQueryClient = () => {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Thời gian dữ liệu được coi là 'Fresh' trên client sau khi hydrate
        staleTime: ONE_HOUR / 12, // 5 phút
        // Thời gian cache được giữ lại sau khi component unmount
        gcTime: ONE_HOUR,
        refetchOnMount: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false
      },
    },
  });
};