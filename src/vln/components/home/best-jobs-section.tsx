import { JobCard as BestJobCard, getJobTypeLabel as getBestJobTypeLabel } from '@/components/home/latest-jobs';
import { JobsPage, JobsPageParam, createHomeJobsSection } from '@/components/home/jobs-horizontal-section';
import { HOME_DEFAULT_JOBTYPE_SLUG, HOME_SECTION_QUERY_KEYS, HOME_SORT_PARAMS } from '@/constants/home';
import { HomeJobsListResponse } from '@/lib/utils/home-jobs';
import { normalizeJob } from '@/lib/utils/normalize-job';
import { jobService } from '@/services/job-service';
import { JobItem } from '@/types/job-dto';

const QUERY_KEY = HOME_SECTION_QUERY_KEYS.bestJobsHorizontal;
const viewAllParams = { jobtype: HOME_DEFAULT_JOBTYPE_SLUG, mode: 'best' as const, sort: HOME_SORT_PARAMS.latest };

const fetchPage = async ({ offset, limit }: JobsPageParam): Promise<JobsPage> => {
  const payload = await jobService.getBestJobs<HomeJobsListResponse<JobItem>>({ offset, limit });
  return {
    items: (payload?.items ?? []).map(normalizeJob),
    total: payload?.total,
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
