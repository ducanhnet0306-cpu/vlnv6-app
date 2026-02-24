import { Location, LocationResponse } from '@/types/location-dto';

export const getLocationIdByName = (
    name?: string | null,
    locationsData?: LocationResponse | null
): number | null => {
    if (!name || !locationsData) return null;

    for (const [key, location] of Object.entries(locationsData)) {
        if (!location) continue;

        // So sanh ten chinh xac.
        if (location.name === name) {
            return location.id ?? (key ? Number(key) : null);
        }

        // Kiem tra ten merge_city (vd: "Vung Tau" ↔ "Ba Ria - Vung Tau").
        if (location.merge_city?.name === name) {
            return location.merge_city.id ?? location.id ?? (key ? Number(key) : null);
        }
    }

    return null;
};
