import { JobItem } from '@/types/job-dto';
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

