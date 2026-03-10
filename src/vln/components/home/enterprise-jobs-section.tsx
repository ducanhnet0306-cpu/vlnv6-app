import { JobCard as EnterpriseJobCard, getJobTypeLabel as getEnterpriseJobTypeLabel } from '@/components/home/latest-jobs';
import { JobsPage, JobsPageParam, createHomeJobsSection } from '@/components/home/jobs-horizontal-section';
import { jobService } from '@/services/job-service';
import { normalizeJob } from '@/lib/utils/normalize-job';
import { HomeJobsApiShape, extractJobsPayload } from '@/lib/utils/home-jobs';

const QUERY_KEY = ['home-enterprise-jobs-horizontal'] as const;
const DEFAULT_JOBTYPE_SLUG = 'tat-ca-viec-lam';

const viewAllParams = { jobtype: DEFAULT_JOBTYPE_SLUG, sort: '3001' as const, isCompany: 'true' };

const fetchPage = async ({ offset, limit }: JobsPageParam): Promise<JobsPage> => {
  const payload = await jobService.getEnterpriseJobs<HomeJobsApiShape>({ limit, offset });
  const { items, total } = extractJobsPayload(payload);
  return {
    items: items.map(normalizeJob),
    total,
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
