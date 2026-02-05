export const SITE_ID = 3;

export const DEFAULT_CATEGORY_ID = 2;
export const DEFAULT_SUBCATEGORY_ID = 3;

export const API_ENDPOINTS = {
    BANNER: {
        GET_BY_CODE: (code: string) => `/cms/v1/banners/${SITE_ID}/${code}`,
        HOME_CODE: "job-home",
        MANAGE_LISTING_CODE: "job-manage-listing",
    },

    CLASSIFIED: {
        QUICK_LINKS: "/job/v1/classifieds/quicklinks",
        LISTING: "/job/v1/classifieds/listing",
        TOP_ADS: "/listing/v1/jobclassifieds/topads",
        DETAIL: (id: string | number) => `/listing/v1/classifieds/${id}/job`,
        SIMILAR: "/job/v1/classifieds/similar",
        SUGGEST: "/job/v1/classifieds/suggest",
        LATEST: "/job/v1/classifieds/latest",
        ENTERPRISE: "/job/v1/classifieds/enterprise",
        APPLIED: "/job/v1/classifieds/applied-listing",
    },

    FILTER: {
        CONFIG: "/job/v1/filters/config",
        VALUES: "/listing/v1/jobfilters/values",
        CANDIDATE_VALUES: "/listing/v1/jobfilters/candidate-values",
    },

    ORGANIZATION: {
        OUTSTANDING: "/job/v1/organizations/outstanding",
        DETAIL: "/job/v1/organizations/detail",
        LISTING: "/job/v1/organizations/listing",
        SUGGESTIONS: "/job/v1/suggests/organizations",
    },

    COMMON: {
        FOOTER: "/job/v1/common/footer",
        MENU_CONFIG: "/listing/v1/common/config",
        JOB_CONFIG: "/job/v1/common/config",
    },

    LOCATION: {
        CITIES_CONFIG: "/job/v1/cities/config",
    },

    SEO: {
        LISTING: "/seo/v1/seo/job-listing",
        HOME: "/seo/v1/seo/job-home",
        JOBSEEKER: "/seo/v1/seo/job-jobseeker",
        CANDIDATE: "/seo/v1/seo/job-candidate",
    },

    USER: {
        PROFILE: (id: string | number) => `/listing/v1/users/${id}/profile`,
    },

    TRACKING: {
        VIEW: "/listing/v1/classifieds/tracking-view",
        IMPRESSION: "/listing/v1/classifieds/tracking-impression",
        CONTACT: "/listing/v1/classifieds/tracking-contact",
    },
} as const;

export const PAGINATION = {
    DEFAULT_OFFSET: 0,
    DEFAULT_LIMIT: 10,
    HOME_HOT_JOBS_LIMIT: 6,
    HOME_NEW_JOBS_LIMIT: 20,
    HOME_ENTERPRISE_JOBS_LIMIT: 6,
    HOME_COMPANIES_LIMIT: 18,
    HOME_COMPANIES_PER_PAGE: 3,
} as const;