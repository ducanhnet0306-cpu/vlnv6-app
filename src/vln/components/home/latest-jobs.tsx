import React, { memo, useCallback, useMemo, useState } from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { View, Text } from '@/components/ui/themed';
import { Badge } from '@/components/ui/badge';
import { JobListItemDto } from '@/types/job-dto';
import { QuickLinkDto } from '@/types/filter-dto';
import { getServiceCardDisplay } from '@/constants/service-display';
import { commonStyles } from '@/constants/styles';
import colors from '@/constants/colors';
import { getTimeAgo as formatTimeAgo } from '@/lib/utils/date';
import { toast } from '@/components/ui/toast';
import JobCardMeta from '@/components/ui/job-card-meta';
import JobIndustryIcon from '@/components/ui/job-industry-icon';

const DEFAULT_SALARY = 'Thỏa thuận';
const DEFAULT_LOCATION = 'Toàn quốc';
const DEFAULT_JOB_TYPE_LABEL = 'Giúp việc, tạp vụ';
const PARTNER_LABEL = 'Đối tác';

const styles = StyleSheet.create({
  logoImage: {
    width: '100%',
    height: '100%',
  },
});

const getFirstMappedLabel = (ids: number[] | undefined, map: Map<number, string>) => {
  if (!Array.isArray(ids) || ids.length === 0) return '';

  for (const id of ids) {
    const label = map.get(id);
    if (label) return label;
  }

  return '';
};

export const buildJobTypeNameMap = (links: QuickLinkDto[] = []) => {
  const map = new Map<number, string>();
  links.forEach((item) => {
    if (item?.id && item?.name) {
      map.set(item.id, item.name);
    }
  });
  return map;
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

  const cardDynamicStyle = useMemo(() => ({
    backgroundColor: serviceDisplay.background,
    borderColor: serviceDisplay.borderColor,
  }), [serviceDisplay.background, serviceDisplay.borderColor]);

  const logoUri = job.company_image || job.company_logo || '';

  return (
    <TouchableOpacity
      className="p-4 rounded-sz-sm border mb-3"
      style={[commonStyles.cardBase, cardDynamicStyle]}
      onPress={handlePress}
    >
      <View className="flex-row gap-sm mb-2 items-start">
        <View className="w-sz-logo h-sz-logo rounded-sz-xs border border-background-border overflow-hidden bg-white items-center justify-center">
          {isCompany && logoUri ? (
            <Image
              source={{ uri: logoUri }}
              style={styles.logoImage}
              contentFit="contain"
              transition={200}
            />
          ) : (
            <JobIndustryIcon iconPos={job.icon_pos} industryName={jobTypeLabel} />
          )}
        </View>

        <View className="flex-1">
          <View>
            <Text
              className="text-base font-bold text-text-dark"
              numberOfLines={3}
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
              <View className="flex-row items-center gap-xs mt-1 h-xl">
                <Text className="text-xs font-bold text-status-partner">
                  {PARTNER_LABEL}
                </Text>
                <View className="w-px h-sz-divider-sm bg-background-border" />
                <Text className="flex-1 text-xs text-text" numberOfLines={1}>
                  {job.company_name}
                </Text>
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
