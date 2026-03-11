export const SITE_ID = 3;

export const DEFAULT_CATEGORY_ID = 2;
export const DEFAULT_SUBCATEGORY_ID = 3;
export const TOP_ADS_CATEGORY_ID = 3;

export const API_ENDPOINTS = {
    BANNER: {
        GET_BY_CODE: (code: string) => `/cms/v1/banners/${SITE_ID}/${code}`,
        HOME_CODE: "job-home",
        MANAGE_LISTING_CODE: "job-manage-listing",
    },

    CLASSIFIED: {
        QUICK_LINKS: "/v1/classifieds/quicklinks",
        LISTING: "/v1/classifieds/listing",
        TOP_ADS: "/v1/jobclassifieds/topads",
        BEST_JOBS: "/v1/classifieds/listing",
        RECOMMENDED_BY_CV: "/v1/classifieds/suggest?city_id=30&district_ids=370&job_types=14",
        DETAIL: (id: string | number) => `/v1/classifieds/${id}/job`,
        SIMILAR: "/v1/classifieds/similar",
        SUGGEST: "/v1/classifieds/suggest",
        LATEST: "/v1/classifieds/latest",
        ENTERPRISE: "/v1/classifieds/enterprise",
        APPLIED: "/v1/classifieds/applied-listing",
    },

    FILTER: {
        CONFIG: "/v1/filters/config",
        VALUES: "/v1/jobfilters/values",
        CANDIDATE_VALUES: "/v1/jobfilters/candidate-values",
    },

    ORGANIZATION: {
        OUTSTANDING: "/v1/organizations/outstanding",
        DETAIL: "/v1/organizations/detail",
        LISTING: "/v1/organizations/listing",
        SUGGESTIONS: "/v1/suggests/organizations",
    },

    COMMON: {
        FOOTER: "/v1/common/footer",
        MENU_CONFIG: "/v1/common/config",
        JOB_CONFIG: "/v1/common/config",
    },

    LOCATION: {
        CITIES_CONFIG: "/v1/cities/config",
    },

    SEO: {
        LISTING: "/v1/seo/job-listing",
        HOME: "/v1/seo/job-home",
        JOBSEEKER: "/v1/seo/job-jobseeker",
        CANDIDATE: "/v1/seo/job-candidate",
    },

    USER: {
        PROFILE: (id: string | number) => `/v1/users/${id}/profile`,
    },

    TRACKING: {
        VIEW: "/v1/classifieds/tracking-view",
        IMPRESSION: "/v1/classifieds/tracking-impression",
        CONTACT: "/v1/classifieds/tracking-contact",
    },
} as const;



export const PAGINATION = {
    DEFAULT_OFFSET: 0,
    DEFAULT_LIMIT: 10,
    LISTING_FEED_OFFSET: 0,
    LISTING_FEED_LIMIT: 30,
    HOME_HOT_JOBS_LIMIT: 6,
    HOME_NEW_JOBS_LIMIT: 20,
    HOME_ENTERPRISE_JOBS_LIMIT: 6,
    HOME_COMPANIES_LIMIT: 18,
    HOME_COMPANIES_PER_PAGE: 3,
} as const;

export const LISTING_FEED_PARAMS = {
    limit: PAGINATION.LISTING_FEED_LIMIT,
    offset: PAGINATION.LISTING_FEED_OFFSET,
} as const;
