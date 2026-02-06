import { LocationResponse } from '@/types/location-dto';

export const getLocationIdByName = (
    name?: string | null,
    locationsData?: LocationResponse | null
) => {
    if (!name || !locationsData) return null;
    const entries = Object.values(locationsData) as Array<{ id?: number; name?: string } | null>;
    return entries.find((location) => location?.name === name)?.id ?? null;
};
