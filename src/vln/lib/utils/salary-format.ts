export const getSalaryDisplay = (value: string | null, fallback = 'Chọn mức lương') => {
    if (!value || value === 'Tất cả') return fallback;
    const matches = value.match(/\d[\d.]+/g);
    if (matches && matches.length >= 2) {
        const min = Math.round(Number(matches[0].replace(/\./g, '')) / 1_000_000);
        const max = Math.round(Number(matches[1].replace(/\./g, '')) / 1_000_000);
        if (!Number.isNaN(min) && !Number.isNaN(max)) {
            return `${min} - ${max} triệu`;
        }
    }
    return value;
};
