import { CardProductType, JobItem } from '@/types/job-dto';
import { QuickLinkDto } from '@/types/filter-dto';

type FilterLinksSource = QuickLinkDto[] | {
    links?: QuickLinkDto[];
    data?: {
        links?: QuickLinkDto[];
    };
} | null | undefined;

export const buildJobTypeNameMap = (filtersData: FilterLinksSource) => {
    const linkItems = Array.isArray(filtersData)
        ? filtersData
        : Array.isArray(filtersData?.links)
            ? filtersData.links
            : Array.isArray(filtersData?.data?.links)
                ? filtersData.data.links
                : [];
    const map = new Map<number, string>();
    linkItems.forEach((item) => {
        if (typeof item.id === 'number' && item.name) {
            map.set(item.id, item.name);
        }
    });
    return map;
};

const normalizeLogoUrl = (rawLogo: string) => {
    if (!rawLogo) return '';
    if (/^https?:\/\//i.test(rawLogo)) return rawLogo;
    return `${process.env.EXPO_PUBLIC_API_URL || ''}${rawLogo}`;
};

export const mapJobItemToCardProduct = (
    item: JobItem,
    jobTypeNameById: Map<number, string>
): CardProductType => {
    const price = 'price' in item ? item.price || 0 : 0;
    const salaryInMillions = price > 0 ? Math.max(1, Math.round(price / 1_000_000)) : 0;
    const serviceTypes = 'service_ids' in item
        ? item.service_ids || (item.service_id ? [item.service_id] : [])
        : [];
    const rawLogo = 'company_image' in item ? item.company_image || '' : '';
    const jobTypes = 'job_types' in item ? item.job_types ?? [] : [];
    return {
        id: item.id.toString(),
        jobTitle: item.title,
        companyName: 'company_name' in item ? item.company_name || '' : '',
        companyLogo: normalizeLogoUrl(rawLogo),
        priceDisplay: 'price_display' in item ? item.price_display || '' : undefined,
        salaryMin: salaryInMillions,
        salaryMax: salaryInMillions,
        jobCategory: jobTypes
            .map((id) => jobTypeNameById.get(id))
            .filter((name): name is string => !!name)
            .join(', '),
        location: 'location' in item ? item.location || '' : '',
        benefits: [],
        url: item.url,
        phoneNumber: 'phone_display' in item ? item.phone_display || item.phone || '' : '',
        phoneDial: 'phone' in item ? item.phone || '' : '',
        postedTime: 'publish_display' in item ? item.publish_display || '' : '',
        serviceTypes,
        isCompany: 'is_company' in item ? !!item.is_company : false,
        isPartner: 'is_partner' in item ? !!item.is_partner : false,
    };
};

export const transformJobUrl = (url: string): string => {
    // Kiểm tra nếu URL không chứa "tai"
    if (!url.includes("tai")) {
        return '';
    }

    // Tách URL thành 2 phần dựa trên "tai"
    const [firstPart, secondPart] = url.split("tai");

    // Thay thế "tim-viec-lam" thành "tuyen-dung" ở phần đầu
    const transformedFirstPart = firstPart.replace("tim-viec-lam", "tuyen-dung");

    // Ghép lại với "tai" ở giữa
    return transformedFirstPart;
}
