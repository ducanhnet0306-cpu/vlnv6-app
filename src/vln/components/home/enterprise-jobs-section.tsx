import React, { memo, useCallback, useMemo } from 'react';
import { JobCard as EnterpriseJobCard, getJobTypeLabel as getEnterpriseJobTypeLabel } from '@/components/home/latest-jobs';
import { JobsHorizontalSection, JobsPage, JobsPageParam } from '@/components/home/jobs-horizontal-section';
import { jobService } from '@/services/job-service';
import { normalizeJob } from '@/lib/utils/normalize-job';
import { HomeJobsApiShape, extractJobsPayload } from '@/lib/utils/home-jobs';
import { JobListItemDto } from '@/types/job-dto';

const QUERY_KEY = ['home-enterprise-jobs-horizontal'] as const;
const DEFAULT_JOBTYPE_SLUG = 'tat-ca-viec-lam';

interface EnterpriseJobsSectionProps {
  jobTypeNameById: Map<number, string>;
  onJobPress: (job: JobListItemDto) => void;
  refreshKey?: number;
}

export const EnterpriseJobsSection = memo(({
  jobTypeNameById,
  onJobPress,
  refreshKey,
}: EnterpriseJobsSectionProps) => {
  const viewAllParams = useMemo(
    () => ({ jobtype: DEFAULT_JOBTYPE_SLUG, sort: 'enterprise' as const, isCompany: 'true' }),
    [],
  );

  const fetchPage = useCallback(async ({ offset, limit }: JobsPageParam): Promise<JobsPage> => {
    const payload = await jobService.getEnterpriseJobs<HomeJobsApiShape>({ limit, offset });
    const { items, total } = extractJobsPayload(payload);
    return {
      items: items.map(normalizeJob),
      total,
    };
  }, []);

  return (
    <JobsHorizontalSection
      sectionId="enterprise-jobs"
      title="Tin từ doanh nghiệp"
      viewAllParams={viewAllParams}
      queryKey={QUERY_KEY}
      refreshKey={refreshKey}
      jobTypeNameById={jobTypeNameById}
      onJobPress={onJobPress}
      getJobTypeLabel={getEnterpriseJobTypeLabel}
      CardComponent={EnterpriseJobCard}
      fetchPage={fetchPage}
    />
  );
});

EnterpriseJobsSection.displayName = 'EnterpriseJobsSection';
