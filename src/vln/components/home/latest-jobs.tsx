import React, { memo, useCallback, useMemo, useState } from 'react';
import { TouchableOpacity } from 'react-native';
import { View, Text } from '@/components/ui/themed';
import { Badge } from '@/components/ui/badge';
import { JobListItemDto } from '@/types/job-dto';
import { getServiceCardDisplay } from '@/constants/service-display';
import { commonStyles, createCardSurfaceStyle } from '@/constants/styles';
import { getTimeAgo as formatTimeAgo } from '@/lib/utils/date';
import { toast } from '@/components/ui/toast';
import JobCardMeta from '@/components/ui/job-card-meta';
import LogoCard from '@/components/ui/logo-card';
import { CheckCircleIcon } from '../icons/check-circle';
import colors from '@/constants/colors';

const DEFAULT_SALARY = 'Thỏa thuận';
const DEFAULT_LOCATION = 'Toàn quốc';
const DEFAULT_JOB_TYPE_LABEL = 'Giúp việc, tạp vụ';
const PARTNER_LABEL = 'Đối tác';

const getFirstMappedLabel = (ids: number[] | undefined, map: Map<number, string>) => {
  if (!Array.isArray(ids) || ids.length === 0) return '';

  for (const id of ids) {
    const label = map.get(id);
    if (label) return label;
  }

  return '';
};

export const getJobTypeLabel = (job: JobListItemDto, map: Map<number, string>) => {
  const subCategoryLabel = job.subcategory_id ? map.get(job.subcategory_id) : undefined;
  if (subCategoryLabel) return subCategoryLabel;

  const categoryLabel = job.category_id ? map.get(job.category_id) : undefined;
  if (categoryLabel) return categoryLabel;

  const jobTypeLabel = getFirstMappedLabel(job.job_types, map);
  if (jobTypeLabel) return jobTypeLabel;

  return getFirstMappedLabel(job.category_ids, map);
};

interface JobCardProps {
  job: JobListItemDto;
  onPress: (job: JobListItemDto) => void;
  jobTypeLabel: string;
}

export const JobCard = memo(({ job, onPress, jobTypeLabel }: JobCardProps) => {
  const [isLiked, setIsLiked] = useState(false);
  const isHot = Boolean(job.is_hot);
  const isUrgent = Boolean(job.is_urgent);
  const isCompany = job.is_company !== false;
  const showCompany = Boolean(job.company_name && isCompany);
  const hasBadges = isHot || isUrgent;

  const handlePress = useCallback(() => {
    onPress(job);
  }, [onPress, job]);
  const handleLike = useCallback(() => {
    setIsLiked((prev) => !prev);
    toast.info('Tính năng sắp ra mắt. Vui lòng thử lại sau.');
  }, []);

  const timeAgo = useMemo(() => formatTimeAgo(job.created_at), [job.created_at]);
  const serviceDisplay = getServiceCardDisplay(job.display_service_ids ?? []);

  const cardDynamicStyle = useMemo(
    () => createCardSurfaceStyle(serviceDisplay.background, serviceDisplay.borderColor),
    [serviceDisplay.background, serviceDisplay.borderColor],
  );
  // Phân tích an toàn cấp độ tổ chức để tránh NaN.
  const orgLevel = React.useMemo(() => {
    const v = job?.org_level;
    if (v === undefined || v === null) return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  }, [job?.org_level]);

  const logoUri = job.company_image || job.company_logo || '';
  const industryId = useMemo(() => {
    if (!Array.isArray(job.job_types)) return undefined;
    return job.job_types.find((id) => Number.isFinite(id));
  }, [job.job_types]);

  return (
    <TouchableOpacity
      className="p-lg rounded-sz-sm border mb-md"
      style={[commonStyles.cardBase, cardDynamicStyle]}
      onPress={handlePress}
    >
      <View className="flex-row gap-sm mb-2 items-start">
        <View className="w-sz-logo h-sz-logo rounded-sz-xs border border-background-border overflow-hidden bg-white items-center justify-center">
          <LogoCard logoUri={logoUri} isCompany={isCompany} industryId={industryId} />
        </View>

        <View className="flex-1">
          <View>
            <Text
              className="text-base font-bold text-text-dark"
              numberOfLines={2}
              style={[
                commonStyles.textBase.noFontPadding,
                hasBadges ? commonStyles.lineHeight.loose : commonStyles.lineHeight.normal
              ]}
            >
              {isHot ? (
                <>
                  <Badge type="hot" />
                  <Text> </Text>
                </>
              ) : null}
              {isUrgent ? (
                <>
                  <Badge type="urgent" />
                  <Text> </Text>
                </>
              ) : null}
              {job.title}
            </Text>

            {showCompany ? (
              <View className="flex-row items-center gap-xs mt-xs h-xl">
                {job.is_partner ? (
                  <>
                    <Text className="text-xs font-bold text-status-partner">
                      {PARTNER_LABEL}
                    </Text>
                    <View className="w-px h-sz-divider-sm bg-background-border" />
                  </>
                ) : null}

                <Text className="flex-1 text-xs text-text" numberOfLines={1}>
                  {job.company_name}
                </Text>

                {orgLevel === 3 && (
                  <CheckCircleIcon width={16} height={16} color={colors.status.urgent} />
                )}
              </View>
            ) : null}
          </View>
        </View>
      </View>

      <JobCardMeta
        salary={job.salary || DEFAULT_SALARY}
        jobType={jobTypeLabel || DEFAULT_JOB_TYPE_LABEL}
        location={job.location || DEFAULT_LOCATION}
        timePosted={timeAgo}
        isLiked={isLiked}
        onLikePress={handleLike}
      />
    </TouchableOpacity>
  );
});

JobCard.displayName = 'JobCard';
