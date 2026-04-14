import { useCallback, useMemo, useEffect, useState } from 'react';
import { Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { toast } from '@/components/ui/toast';
import { useGetJob } from '@/hooks/services/use-job-service';
import { useGetCommonConfig } from '@/hooks/services/use-common-config-service';
import slugify from '@/lib/utils/slugify';

const GENDER_LABEL: Record<number, string> = { 1: 'Nam', 2: 'Nữ' };
const FALLBACK = 'Đang cập nhật';

export interface JobDetailData {
    job: ReturnType<typeof useGetJob>['data'];
    isLoading: boolean;
    isError: boolean;
    isLiked: boolean;
    companyLogoSource: { uri: string } | number;
    orgSizeName: string | undefined;
    industryText: string | undefined;
    jobTypeText: string;
    recruitmentQuantityText: string;
    displayTexts: {
        address: string;
        price: string;
        updated: string;
        location: string;
        company: string;
        gender: string;
        age: string;
    };
    source: { html: string };
    images: string[];
    refetch: () => void;
    handleBack: () => void;
    handleViewCompany: () => Promise<void>;
    handleReport: () => void;
    handleShare: () => void;
    handlePressLike: () => void;

    // Basic info parsed from parameters as dynamic label/value pairs
    basicInfo: Array<{
        label: string;
        value?: string;
        icon?: string;
        url?: string;
    }>;
}

export function useJobDetail(jobId: string): JobDetailData {
    const router = useRouter();
    const { data: job, isLoading, isError, refetch } = useGetJob(jobId);
    const { data: commonConfig } = useGetCommonConfig();
    const [isLiked, setIsLiked] = useState(false);

    useEffect(() => {
        if (!isLoading && !isError && job === null) {
            router.replace('/+not-found');
        }
    }, [isLoading, isError, job, router]);

    const org = job?.organization;

    const companyLogoSource = useMemo(
        () => (org?.logo ? { uri: org.logo } : require('@/assets/images/default-logo-business.png')),
        [org?.logo],
    );

    const orgSizeName = useMemo(() => {
        if (!commonConfig || !org?.org_size) return undefined;
        const list = (commonConfig as any).org_sizes as Array<{ id?: number; name?: string }> | undefined;
        if (!Array.isArray(list)) return undefined;
        return list.find((it) => Number(it?.id) === Number(org.org_size))?.name ?? undefined;
    }, [commonConfig, org?.org_size]);

    const industryIdsKey = org?.industry_ids ? JSON.stringify(org.industry_ids) : '';
    const industryText = useMemo(() => {
        const ids = org?.industry_ids;
        if (!commonConfig || !Array.isArray(ids) || ids.length === 0) return undefined;
        const list = (commonConfig as any).org_industries as Array<{ id?: number; name?: string }> | undefined;
        if (!Array.isArray(list)) return undefined;
        const names = ids
            .map((id) => list.find((it) => Number(it?.id) === Number(id))?.name)
            .filter(Boolean) as string[];
        return names.length ? names.join(', ') : undefined;
    }, [commonConfig, industryIdsKey]);

    const jobTypesKey = job?.job_types ? JSON.stringify(job.job_types) : '';
    const jobTypeText = useMemo(() => {
        const types = job?.job_types;
        if (!commonConfig || !Array.isArray(types) || types.length === 0) return FALLBACK;
        const list = (commonConfig as any).job_types as Array<{ id?: number; name?: string }> | undefined;
        if (!Array.isArray(list)) return FALLBACK;
        const names = types
            .map((id) => list.find((it) => Number(it?.id) === Number(id))?.name)
            .filter(Boolean) as string[];
        return names.length ? names.join(', ') : FALLBACK;
    }, [commonConfig, jobTypesKey]);

    const recruitmentQuantityText = useMemo(() => {
        const params = job?.parameters;
        if (!Array.isArray(params) || params.length === 0) return FALLBACK;
        const normalizedTarget = 'số lượng tuyển dụng';
        const target = params.find((item) => {
            const normalized = item?.label?.trim().toLocaleLowerCase('vi-VN') ?? '';
            return normalized === normalizedTarget || normalized.includes(normalizedTarget);
        });
        return target?.value?.trim() || target?.label?.trim() || FALLBACK;
    }, [job?.parameters]);

    const basicInfo = useMemo(() => {
        const params: Array<any> = Array.isArray(job?.parameters) ? job!.parameters : [];
        if (!Array.isArray(params) || params.length === 0) return [];
        return params.map((p) => ({
            label: (p?.label ?? '').toString().trim(),
            value: (p?.value ?? p?.label ?? '').toString().trim() || undefined,
            icon: p?.icon,
            url: p?.url,
        }));
    }, [job?.parameters]);

    const displayTexts = useMemo(
        () => ({
            address: org?.address || job?.merge_address || FALLBACK,
            price: job?.price_display || 'Thương lượng',
            updated: job?.publish_display || FALLBACK,
            location: job?.location || job?.merge_address || FALLBACK,
            company: org?.name || job?.job_company_name || job?.contact_name || FALLBACK,
            gender: GENDER_LABEL[job?.job_gender ?? 0] ?? 'Không yêu cầu',
            age:
                job?.job_min_age && job?.job_max_age
                    ? `${job.job_min_age}-${job.job_max_age} tuổi`
                    : 'Không yêu cầu',
        }),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [
            org?.address, org?.name,
            job?.merge_address, job?.price_display, job?.publish_display,
            job?.location, job?.job_company_name, job?.contact_name,
            job?.job_gender, job?.job_min_age, job?.job_max_age,
        ],
    );

    const source = useMemo(() => ({ html: job?.body || '' }), [job?.body]);

    const images = useMemo(() => {
        if (!job?.images) return [];
        return job.images.map((image) => image.url || image.thumb_url).filter(Boolean) as string[];
    }, [job?.images]);

    const handleBack = useCallback(() => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace('/');
        }
    }, [router]);

    const handleViewCompany = useCallback(async () => {
        const slug = slugify(org?.name ?? job?.job_company_name ?? 'unknown', org?.id ?? 'unknown');
        if (!slug) {
            toast.info('Không tìm thấy đường dẫn công ty.');
            return;
        }
        try {
            await Linking.openURL('https://vieclam.net/doanh-nghiep/' + slug);
        } catch {
            toast.info('Không thể mở liên kết.');
        }
    }, [org?.name, org?.id, job?.job_company_name]);

    const handleReport = useCallback(() => {
        toast.info('Tính năng sắp ra mắt. Vui lòng thử lại sau.');
    }, []);

    const handleShare = useCallback(() => {
        toast.info('Tính năng sắp ra mắt. Vui lòng thử lại sau.');
    }, []);

    const handlePressLike = useCallback(() => {
        setIsLiked((prev) => !prev);
        toast.info('Tính năng sắp ra mắt. Vui lòng thử lại sau.');
    }, []);

    return {
        job,
        isLoading,
        isError,
        isLiked,
        companyLogoSource,
        orgSizeName,
        industryText,
        jobTypeText,
        recruitmentQuantityText,
        displayTexts,
        source,
        images,
        refetch,
        handleBack,
        handleViewCompany,
        handleReport,
        handleShare,
        handlePressLike,
        basicInfo,
    } as JobDetailData;
}
