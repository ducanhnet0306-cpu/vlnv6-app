import { JobCard as EnterpriseJobCard, getJobTypeLabel as getEnterpriseJobTypeLabel } from '@/components/home/latest-jobs';
import { JobsPage, JobsPageParam, createHomeJobsSection } from '@/components/home/jobs-horizontal-section';
import { HOME_DEFAULT_JOBTYPE_SLUG, HOME_SECTION_QUERY_KEYS, HOME_SORT_PARAMS } from '@/constants/home';
import { HomeJobsListResponse } from '@/lib/utils/home-jobs';
import { normalizeJob } from '@/lib/utils/normalize-job';
import { jobService } from '@/services/job-service';
import { JobItem } from '@/types/job-dto';

const QUERY_KEY = HOME_SECTION_QUERY_KEYS.enterpriseJobsHorizontal;
const viewAllParams = { jobtype: HOME_DEFAULT_JOBTYPE_SLUG, sort: HOME_SORT_PARAMS.enterprise, isCompany: 'true' as const };

const fetchPage = async ({ offset, limit }: JobsPageParam): Promise<JobsPage> => {
  const payload = await jobService.getEnterpriseJobs<HomeJobsListResponse<JobItem>>({ limit, offset });
  return {
    items: (payload?.items ?? []).map(normalizeJob),
    total: payload?.total,
  };
};

export const EnterpriseJobsSection = createHomeJobsSection({
  displayName: 'EnterpriseJobsSection',
  sectionId: 'enterprise-jobs',
  title: 'Tin từ doanh nghiệp',
  viewAllParams,
  queryKey: QUERY_KEY,
  getJobTypeLabel: getEnterpriseJobTypeLabel,
  CardComponent: EnterpriseJobCard,
  fetchPage,
});
