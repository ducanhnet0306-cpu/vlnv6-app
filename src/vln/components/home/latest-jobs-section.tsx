import { JobCard, getJobTypeLabel } from '@/components/home/latest-jobs';
import { JobsPage, JobsPageParam, createHomeJobsSection } from '@/components/home/jobs-horizontal-section';
import { jobService } from '@/services/job-service';
import { normalizeJob } from '@/lib/utils/normalize-job';
import { HomeJobsApiShape, extractJobsPayload } from '@/lib/utils/home-jobs';

const QUERY_KEY = ['home-latest-jobs-horizontal'] as const;
const DEFAULT_JOBTYPE_SLUG = 'tat-ca-viec-lam';

const viewAllParams = { jobtype: DEFAULT_JOBTYPE_SLUG, sort: '3000' as const };

const fetchPage = async ({ offset, limit }: JobsPageParam): Promise<JobsPage> => {
  const payload = await jobService.getLatestJobs<HomeJobsApiShape>({ limit, offset });
  const { items, total } = extractJobsPayload(payload);
  return {
    items: items.map(normalizeJob),
    total,
  };
};

export const LatestJobsSection = createHomeJobsSection({
  displayName: 'LatestJobsSection',
  sectionId: 'latest-jobs',
  title: 'Việc làm mới nhất',
  viewAllParams,
  queryKey: QUERY_KEY,
  getJobTypeLabel,
  CardComponent: JobCard,
  fetchPage,
});
