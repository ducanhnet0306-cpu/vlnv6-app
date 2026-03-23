export interface UserProfile {
    user_id: number;
    user_uid: string;
    phone: string;
    full_name: string;
    email: string;
    avatar: string;
    gender: number;
    birth_year: number;
    city_id: number;
    district_id: number;
    experience: number;
    education: number;
    school: number;
    min_salary: number;
    max_salary: number;
    salary_type: number;
    contract_type: number;
    locations: number[];
    job_types: number[];
    skills: string;
    benefit_ids: number[];
    publish: boolean;
    published_at: string; // ISO date string
    is_satisfied: boolean;
    is_blocked: boolean;
    is_changed: boolean;
    changed_at: string; // ISO date string
    approved_id: number;
    created: string; // ISO date string
    updated: string; // ISO date string
    age: number;
    score: number;
    has_experience: boolean;
    old_position: number;
    is_ready: boolean;
    view: number;
    allow_apply: boolean;
    salary: number;
    experiences: Experience[];
    process_state: number;
    processed_by: number;
    off_publish_by: number;
    missing_fields: number;
    complete_percentage: number;
    actived_at: string; // ISO date string
    is_job_type_delete: boolean;
    apply_auto: boolean;
    apply_auto_expired: string; // ISO date string
    expired_message: string;
}

export interface Experience {
    company_name: string;
    start_date: string; // ISO date string
    end_date: string; // ISO date string
    position: number;
    description: string;
}

export interface EnrichedUserProfile extends UserProfile {
    gender_name?: string;
    education_name?: string;
    experience_name?: string;
    contract_type_name?: string;
    salary_type_name?: string;
    process_state_name?: string;
    benefit_names?: string[];
    job_type_names?: string[];
}