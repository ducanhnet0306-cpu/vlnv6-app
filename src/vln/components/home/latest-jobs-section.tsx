import React, { memo, useCallback, useMemo } from 'react';
import { JobCard, getJobTypeLabel } from '@/components/home/latest-jobs';
import { JobsHorizontalSection, JobsPage, JobsPageParam } from '@/components/home/jobs-horizontal-section';
import { jobService } from '@/services/job-service';
import { normalizeJob } from '@/lib/utils/normalize-job';
import { HomeJobsApiShape, extractJobsPayload } from '@/lib/utils/home-jobs';
import { JobListItemDto } from '@/types/job-dto';

const QUERY_KEY = ['home-latest-jobs-horizontal'] as const;
const DEFAULT_JOBTYPE_SLUG = 'tat-ca-viec-lam';

interface LatestJobsSectionProps {
  jobTypeNameById: Map<number, string>;
  onJobPress: (job: JobListItemDto) => void;
  refreshKey?: number;
}

export const LatestJobsSection = memo(({
  jobTypeNameById,
  onJobPress,
  refreshKey,
}: LatestJobsSectionProps) => {
  const viewAllParams = useMemo(
    () => ({ jobtype: DEFAULT_JOBTYPE_SLUG, sort: 'latest' as const }),
    [],
  );

  const fetchPage = useCallback(async ({ offset, limit }: JobsPageParam): Promise<JobsPage> => {
    const payload = await jobService.getLatestJobs<HomeJobsApiShape>({ limit, offset });
    const { items, total } = extractJobsPayload(payload);
    return {
      items: items.map(normalizeJob),
      total,
    };
  }, []);

  return (
    <JobsHorizontalSection
      sectionId="latest-jobs"
      title="Việc làm mới nhất"
      viewAllParams={viewAllParams}
      queryKey={QUERY_KEY}
      refreshKey={refreshKey}
      jobTypeNameById={jobTypeNameById}
      onJobPress={onJobPress}
      getJobTypeLabel={getJobTypeLabel}
      CardComponent={JobCard}
      fetchPage={fetchPage}
    />
  );
});

LatestJobsSection.displayName = 'LatestJobsSection';
