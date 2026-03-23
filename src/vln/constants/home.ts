import { API_ENDPOINTS } from '@/constants/api';

export const HOME_DEFAULT_JOBTYPE_SLUG = 'tat-ca-viec-lam';

export const HOME_SORT_PARAMS = {
  latest: '3000',
  enterprise: '3001',
} as const;

export const HOME_SECTION_QUERY_KEYS = {
  bestJobsHorizontal: ['home-best-jobs-horizontal'] as const,
  enterpriseJobsHorizontal: ['home-enterprise-jobs-horizontal'] as const,
  latestJobsHorizontal: ['home-latest-jobs-horizontal'] as const,
  suitableJobsHorizontal: ['home-suitable-jobs-horizontal'] as const,
} as const;

export const HOME_REFRESH_QUERY_KEYS: readonly (readonly unknown[])[] = [
  ['banners', API_ENDPOINTS.BANNER.HOME_CODE],
  HOME_SECTION_QUERY_KEYS.bestJobsHorizontal,
  HOME_SECTION_QUERY_KEYS.enterpriseJobsHorizontal,
  HOME_SECTION_QUERY_KEYS.latestJobsHorizontal,
  HOME_SECTION_QUERY_KEYS.suitableJobsHorizontal,
] as const;
