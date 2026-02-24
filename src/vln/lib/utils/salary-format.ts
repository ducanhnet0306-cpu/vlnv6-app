export const getSalaryDisplay = (value: string | null, fallback = 'Chọn mức lương') => {
    if (!value || value === 'Tất cả') return fallback;
    const normalized = value.toLowerCase();
    if (normalized.includes('trieu') || normalized.includes('triệu') || normalized.includes('ty') || normalized.includes('tỷ')) {
        return value;
    }
    const matches = value.match(/\d[\d.]+/g);
    if (matches && matches.length >= 2) {
        const rawMin = Number(matches[0].replace(/\./g, ''));
        const rawMax = Number(matches[1].replace(/\./g, ''));
        if (!Number.isNaN(rawMin) && !Number.isNaN(rawMax)) {
            const isMillionLabel = rawMax <= 5000;
            const min = isMillionLabel ? rawMin : Math.round(rawMin / 1_000_000);
            const max = isMillionLabel ? rawMax : Math.round(rawMax / 1_000_000);
            return `${min} - ${max} triệu`;
        }
    }
    return value;
};
