import { HOME_DEFAULT_JOBTYPE_SLUG } from '@/constants/home';
import { JobListItemDto } from '@/types/job-dto';

export const buildJobDetailParams = (job: JobListItemDto) => {
  const rawUrl = job.url ?? '';
  const normalizedUrl = rawUrl.replace(/^https?:\/\/[^/]+/i, '');
  const segments = normalizedUrl.split('/').filter(Boolean);
  const urlDetail = segments.length ? segments[segments.length - 1] : undefined;
  const urlJobtype = segments.length > 1 ? segments[segments.length - 2] : undefined;

  const stripQueryHash = (value?: string) => value?.split('?')[0].split('#')[0];
  let detail = stripQueryHash(urlDetail);
  const fallbackId = job.id ? String(job.id) : undefined;

  if (detail) {
    if (/^\d+$/.test(detail)) {
      detail = `job-id${detail}`;
    } else if (!/-id\d+/.test(detail) && fallbackId) {
      detail = `job-id${fallbackId}`;
    }
  } else if (fallbackId) {
    detail = `job-id${fallbackId}`;
  }

  return {
    jobtype: urlJobtype || HOME_DEFAULT_JOBTYPE_SLUG,
    detail,
  };
};
