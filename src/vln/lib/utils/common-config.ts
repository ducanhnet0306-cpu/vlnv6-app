export interface LookupItem {
    id: number;
    name: string;
    code?: string;
}

export interface LookupData {
    // Districts & Locations
    group_district: LookupItem[];

    // Review errors
    review_image_error: LookupItem[];
    review_text_error: LookupItem[];

    // Job types
    group_jobtype: LookupItem[];
    job_types: (LookupItem & { code: string })[];
    job_type_groups: (LookupItem & { code: string })[];

    // Filters
    filter_sort: LookupItem[];
    filter_changed_at: LookupItem[];
    filter_gender: LookupItem[];
    filter_is_ready: LookupItem[];
    filter_is_satisfied: LookupItem[];

    // Positions
    jobseeker_position: LookupItem[];

    // Organization
    org_type_filter: LookupItem[];
    org_sort: LookupItem[];
    org_sizes: LookupItem[];
    org_industries: LookupItem[];

    // Job related
    job_sort: LookupItem[];
    job_contract_type: LookupItem[];
    job_salary_type: LookupItem[];

    // Invalid/Error types
    invalid_org_email: LookupItem[];
    invalid_org: LookupItem[];
    invalid_attachments: LookupItem[];

    // User profile
    gender: LookupItem[];
    education: LookupItem[];
    experience: LookupItem[];
    benefits: LookupItem[];

    // Status
    status_id: LookupItem[];
    review_jobseeker_status: LookupItem[];

    // Posting
    posting_experiences: LookupItem[];

    // Allow indexing with string
    [key: string]: LookupItem[];
}

/**
 * Tìm tên (name) của một mục dựa vào id và key trong LookupData.
 * @param key   Tên danh sách trong LookupData, ví dụ: 'education', 'gender'
 * @param id    Id cần tra cứu
 * @param data  Toàn bộ LookupData
 * @returns Tên tương ứng hoặc undefined nếu không tìm thấy
 */
export function lookupName(key: keyof LookupData, id: number, data: LookupData): string | undefined {
    return data[key]?.find((item) => item.id === id)?.name;
}

export const getCandidateStatus = (is_ready: boolean | null, showAll = false) => {
    if (is_ready === true)
        return {
            id: 1,
            name: 'Đi làm ngay',
            color: '#187741',
            icon: '/icons/candidate-status-already.svg'
        };

    // TODO: Xóa showAll sau khi cho hiển thị status khác is_ready.
    if (showAll) {
        if (is_ready === false)
            return {
                id: 2,
                name: 'Cần thêm thời gian chuẩn bị',
                color: '#E59900',
                icon: '/icons/candidate-status-not-ready.svg'
            };
    }
    return {};
};