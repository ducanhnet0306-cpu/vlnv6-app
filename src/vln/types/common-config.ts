interface GroupDistrict {
    id: number;
    name: string;
}

interface ReviewImageError {
    id: number;
    name: string;
}

interface GroupJobType {
    id: number;
    name: string;
}

interface FilterSort {
    id: number;
    name: string;
}

interface JobseekerPosition {
    id: number;
    name: string;
}

interface OrgTypeFilter {
    id: number;
    name: string;
}

interface OrgSort {
    id: number;
    name: string;
}

interface JobSort {
    id: number;
    name: string;
}

interface InvalidOrgEmail {
    id: number;
    name: string;
}

interface Gender {
    id: number;
    name: string;
}

interface StatusId {
    id: number;
    name: string;
}

interface JobContractType {
    id: number;
    name: string;
}

interface OrgSize {
    id: number;
    name: string;
}

interface Education {
    id: number;
    name: string;
}

interface JobSalaryType {
    id: number;
    name: string;
}

interface ReviewTextError {
    id: number;
    name: string;
}

interface FilterChangedAt {
    id: number;
    name: string;
}

interface InvalidOrg {
    id: number;
    name: string;
}

interface FilterGender {
    id: number;
    name: string;
}

interface FilterIsReady {
    id: number;
    name: string;
}

interface FilterIsSatisfied {
    id: number;
    name: string;
}

interface Experience {
    id: number;
    name: string;
}

interface Benefit {
    id: number;
    name: string;
}

interface ReviewJobseekerStatus {
    id: number;
    name: string;
}

interface InvalidAttachment {
    id: number;
    name: string;
}

interface OrgIndustry {
    id: number;
    name: string;
}

interface JobType {
    id: number;
    name: string;
    code: string;
}

interface JobTypeGroup {
    id: number;
    name: string;
    code: string;
}

interface PostingExperience {
    id: number;
    name: string;
}

export interface CommonConfigResponse {
    group_district: GroupDistrict[];
    review_image_error: ReviewImageError[];
    group_jobtype: GroupJobType[];
    filter_sort: FilterSort[];
    jobseeker_position: JobseekerPosition[];
    org_type_filter: OrgTypeFilter[];
    org_sort: OrgSort[];
    job_sort: JobSort[];
    invalid_org_email: InvalidOrgEmail[];
    gender: Gender[];
    status_id: StatusId[];
    job_contract_type: JobContractType[];
    org_sizes: OrgSize[];
    education: Education[];
    job_salary_type: JobSalaryType[];
    review_text_error: ReviewTextError[];
    filter_changed_at: FilterChangedAt[];
    invalid_org: InvalidOrg[];
    filter_gender: FilterGender[];
    filter_is_ready: FilterIsReady[];
    filter_is_satisfied: FilterIsSatisfied[];
    experience: Experience[];
    benefits: Benefit[];
    review_jobseeker_status: ReviewJobseekerStatus[];
    invalid_attachments: InvalidAttachment[];
    org_industries: OrgIndustry[];
    job_types: JobType[];
    job_type_groups: JobTypeGroup[];
    posting_experiences: PostingExperience[];
}