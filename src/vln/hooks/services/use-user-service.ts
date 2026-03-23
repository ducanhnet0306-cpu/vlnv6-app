import { useQuery } from '@tanstack/react-query';
import { userService } from '@/services/user-service';
import { EnrichedUserProfile, UserProfile } from '@/types/user-dto';
import { useAuthStore } from '@/store/use-auth-store';
import { LookupData, lookupName } from '@/lib/utils/common-config';
import { useGetCommonConfig } from '@/hooks/services/use-common-config-service';
import { useMemo } from 'react';

export const useGetSelfProfile = () => {
    const token = useAuthStore((s) => s.token);

    const { data, isLoading, isFetching, isError, refetch } = useQuery({
        queryKey: ['self', token],
        queryFn: () => userService.selfListing<UserProfile>(token ?? ''),
        staleTime: 60 * 1000, // 1 minute
        gcTime: 10 * 60 * 1000, // 10 minutes
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
        enabled: !!token, // Không gọi API khi chưa đăng nhập
    });

    const { data: config } = useGetCommonConfig();

    const enrichedProfile = useMemo((): EnrichedUserProfile | null => {
        if (!data || !config) return data ?? null;
        const lookup = config as unknown as LookupData;
        return {
            ...data,
            gender_name: lookupName('gender', data.gender, lookup),
            education_name: lookupName('education', data.education, lookup),
            experience_name: lookupName('experience', data.experience, lookup),
            contract_type_name: lookupName('job_contract_type', data.contract_type, lookup),
            salary_type_name: lookupName('job_salary_type', data.salary_type, lookup),
            process_state_name: lookupName('review_jobseeker_status', data.process_state, lookup),
            benefit_names: data.benefit_ids
                ?.map((id) => lookupName('benefits', id, lookup))
                .filter((n): n is string => !!n),
            job_type_names: data.job_types
                ?.map((id) => lookupName('job_types', id, lookup))
                .filter((n): n is string => !!n),
        };
    }, [data, config]);

    return { data: enrichedProfile, isLoading, isFetching, isError, refetch };
};