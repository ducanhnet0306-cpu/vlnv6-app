import { JobCard, getJobTypeLabel } from '@/components/home/latest-jobs';
import { JobsPage, JobsPageParam, createHomeJobsSection } from '@/components/home/jobs-horizontal-section';
import { HOME_DEFAULT_JOBTYPE_SLUG, HOME_SECTION_QUERY_KEYS, HOME_SORT_PARAMS } from '@/constants/home';
import { HomeJobsListResponse } from '@/lib/utils/home-jobs';
import { normalizeJob } from '@/lib/utils/normalize-job';
import { jobService } from '@/services/job-service';
import { JobItem } from '@/types/job-dto';

const QUERY_KEY = HOME_SECTION_QUERY_KEYS.latestJobsHorizontal;
const viewAllParams = { jobtype: HOME_DEFAULT_JOBTYPE_SLUG, sort: HOME_SORT_PARAMS.latest };

const fetchPage = async ({ offset, limit }: JobsPageParam): Promise<JobsPage> => {
  const payload = await jobService.getLatestJobs<HomeJobsListResponse<JobItem>>({ limit, offset });
  return {
    items: (payload?.items ?? []).map(normalizeJob),
    total: payload?.total,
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
