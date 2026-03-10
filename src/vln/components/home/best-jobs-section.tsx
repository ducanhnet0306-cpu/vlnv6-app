import { JobCard as BestJobCard, getJobTypeLabel as getBestJobTypeLabel } from '@/components/home/latest-jobs';
import { JobsPage, JobsPageParam, createHomeJobsSection } from '@/components/home/jobs-horizontal-section';
import { jobService } from '@/services/job-service';
import { normalizeJob } from '@/lib/utils/normalize-job';
import { HomeJobsApiShape, extractJobsPayload } from '@/lib/utils/home-jobs';

const QUERY_KEY = ['home-best-jobs-horizontal'] as const;
const DEFAULT_JOBTYPE_SLUG = 'tat-ca-viec-lam';

const viewAllParams = { jobtype: DEFAULT_JOBTYPE_SLUG, sort: 'best' as const };

const fetchPage = async ({ offset, limit }: JobsPageParam): Promise<JobsPage> => {
  const payload = await jobService.getBestJobs<HomeJobsApiShape>({ offset, limit });
  const { items, total } = extractJobsPayload(payload);
  return {
    items: items.map(normalizeJob),
    total,
  };
};

export const BestJobsSection = createHomeJobsSection({
  displayName: 'BestJobsSection',
  sectionId: 'best-jobs',
  title: 'Việc làm tốt nhất',
  viewAllParams,
  queryKey: QUERY_KEY,
  getJobTypeLabel: getBestJobTypeLabel,
  CardComponent: BestJobCard,
  fetchPage,
});
