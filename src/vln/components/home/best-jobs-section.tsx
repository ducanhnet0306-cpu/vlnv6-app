import React, { memo, useCallback, useMemo } from 'react';
import { JobCard as BestJobCard, getJobTypeLabel as getBestJobTypeLabel } from '@/components/home/latest-jobs';
import { JobsHorizontalSection, JobsPage, JobsPageParam } from '@/components/home/jobs-horizontal-section';
import { jobService } from '@/services/job-service';
import { normalizeJob } from '@/lib/utils/normalize-job';
import { HomeJobsApiShape, extractJobsPayload } from '@/lib/utils/home-jobs';
import { JobListItemDto } from '@/types/job-dto';

const QUERY_KEY = ['home-best-jobs-horizontal'] as const;
const DEFAULT_JOBTYPE_SLUG = 'tat-ca-viec-lam';

interface BestJobsSectionProps {
  onJobPress: (job: JobListItemDto) => void;
  jobTypeNameById: Map<number, string>;
  refreshKey?: number;
}

export const BestJobsSection = memo(({
  onJobPress,
  jobTypeNameById,
  refreshKey,
}: BestJobsSectionProps) => {
  const viewAllParams = useMemo(
    () => ({ jobtype: DEFAULT_JOBTYPE_SLUG, sort: 'best' as const }),
    [],
  );

  const fetchPage = useCallback(async ({ offset, limit }: JobsPageParam): Promise<JobsPage> => {
    const payload = await jobService.getBestJobs<HomeJobsApiShape>({ offset, limit });
    const { items, total } = extractJobsPayload(payload);
    return {
      items: items.map(normalizeJob),
      total,
    };
  }, []);

  return (
    <JobsHorizontalSection
      sectionId="best-jobs"
      title="Việc làm tốt nhất"
      viewAllParams={viewAllParams}
      queryKey={QUERY_KEY}
      refreshKey={refreshKey}
      jobTypeNameById={jobTypeNameById}
      onJobPress={onJobPress}
      getJobTypeLabel={getBestJobTypeLabel}
      CardComponent={BestJobCard}
      fetchPage={fetchPage}
    />
  );
});

BestJobsSection.displayName = 'BestJobsSection';
