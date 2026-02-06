export interface SalaryRangeOption {
    label: string;
    min: number;
    max: number;
}

export const formatNumberWithSeparator = (num: string): string => {
    return num.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

export const formatNumber = (text: string) => {
    return text.replace(/[^0-9]/g, '');
};

export const toMillionLabel = (value: string) => {
    const cleaned = formatNumber(value);
    if (!cleaned) return '';
    const millions = Math.round(Number(cleaned) / 1_000_000);
    return `${millions}`;
};

export const getSalarySummaryText = (
    salarySelectedRange: string | null,
    rangeOptions: SalaryRangeOption[],
    salaryMinInput: string,
    salaryMaxInput: string
) => {
    if (salarySelectedRange) {
        const range = rangeOptions.find((r) => r.label === salarySelectedRange);
        if (range) {
            if (range.min === 0) {
                return `Dưới ${range.max} triệu`;
            }
            if (range.max === 5000) {
                return `Từ ${range.min} triệu đến ${range.max / 1000} tỷ`;
            }
            return `Từ ${range.min} triệu đến ${range.max} triệu`;
        }
    }
    if (salaryMinInput && salaryMaxInput) {
        const minLabel = toMillionLabel(salaryMinInput);
        const maxLabel = toMillionLabel(salaryMaxInput);
        return `${minLabel} triệu đến ${maxLabel} triệu`;
    }
    return '';
};
