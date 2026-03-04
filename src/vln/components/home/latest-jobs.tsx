import React, { useMemo, memo, useCallback } from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { View, Text } from '@/components/ui/themed';
import { Icon } from '@/components/ui/icon';
import { JobListItemDto } from '@/types/job-dto';
import { QuickLinkDto } from '@/types/filter-dto';
import { getServiceCardDisplay } from '@/constants/service-display';
import { commonStyles } from '@/constants/styles';
import colors from '@/constants/colors';
import { getIndustryIcon } from '@/lib/utils/icon';
import { getTimeAgo as formatTimeAgo } from '@/lib/utils/date';
import { ClockIcon } from '@/components/icons/clock-icon';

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
  if (job.subcategory_id && map.has(job.subcategory_id)) return map.get(job.subcategory_id) || '';
  if (job.category_id && map.has(job.category_id)) return map.get(job.category_id) || '';
  if (job.job_types && job.job_types.length) {
    const first = job.job_types.find((id) => map.has(id));
    if (first && map.has(first)) return map.get(first) || '';
  }
  if (job.category_ids && job.category_ids.length) {
    const first = job.category_ids.find((id) => map.has(id));
    if (first && map.has(first)) return map.get(first) || '';
  }
  return '';
};

// LatestJobs component đã được tích hợp trực tiếp trong Home. Giữ lại JobCard và các utils dùng chung.

const styles = StyleSheet.create({
  logoImage: {
    width: '100%',
    height: '100%',
  },
});

const HotBadge: React.FC = () => (
  <View className="bg-status-hot px-[10px] h-[20px] rounded-sz-sm flex-row items-center gap-xxs translate-y-xs">
    <Icon name="Sparkles" size={10} color={colors.white} fill={colors.white} />
    <Text className="text-white text-tiny font-bold" style={{ color: colors.white }}>Hot</Text>
  </View>
);

const UrgentBadge: React.FC = () => (
  <View className="bg-status-urgent px-[10px] h-[20px] rounded-sz-sm flex-row items-center gap-xxs translate-y-xs">
    <Icon name="Zap" size={10} color={colors.warning} fill={colors.warning} />
    <Text className="text-white text-tiny font-bold" style={{ color: colors.white }}>Gấp</Text>
  </View>
);

export const JobCard = memo(({ job, onPress, jobTypeLabel }: { job: JobListItemDto; onPress: (job: JobListItemDto) => void; jobTypeLabel: string }) => {
  const isHot = Boolean(job.is_hot);
  const isUrgent = Boolean(job.is_urgent);
  const isCompany = job.is_company !== false;
  const showCompany = Boolean(job.company_name && isCompany);

  const handlePress = useCallback(() => {
    onPress(job);
  }, [onPress, job]);

  const timeAgo = useMemo(() => formatTimeAgo(job.created_at), [job.created_at]);

  const hasBadges = isHot || isUrgent;
  const serviceTypes = job.service_ids ?? (typeof job.service_id === 'number' ? [job.service_id] : []);
  const serviceDisplay = getServiceCardDisplay(serviceTypes);
  
  const cardDynamicStyle = useMemo(() => ({
    backgroundColor: serviceDisplay.background,
    borderColor: serviceDisplay.borderColor,
  }), [serviceDisplay.background, serviceDisplay.borderColor]);

  const logoUri = job.company_image || job.company_logo || '';
  const fallbackImageUri = job.images && job.images.length > 0 ? job.images[0] : '';
  const industryIconName = getIndustryIcon(jobTypeLabel ?? '');

  return (
    <TouchableOpacity
      className="p-4 rounded-sz-sm border mb-3"
      style={[commonStyles.cardBase, cardDynamicStyle]}
      onPress={handlePress}
    >
      <View className="flex-row gap-sm mb-2 items-start">
        <View className="w-sz-logo h-sz-logo rounded-sz-xs border border-background-border overflow-hidden bg-white items-center justify-center">
          {isCompany && (logoUri || fallbackImageUri) ? (
            <Image
              source={{ uri: logoUri || fallbackImageUri }}
              style={styles.logoImage}
              contentFit={logoUri ? "contain" : "cover"}
              transition={200}
            />
          ) : (
            <View className="w-pc-full h-pc-full items-center justify-center bg-background-tint">
              <Icon name={industryIconName} size={32} color={colors.primary} />
            </View>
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
              {isHot && (
                <>
                  <HotBadge />
                  <Text> </Text>
                </>
              )}
              {isUrgent && (
                <>
                  <UrgentBadge />
                  <Text> </Text>
                </>
              )}
              {job.title}
            </Text>

            {showCompany ? (
              <View className="flex-row items-center gap-xs mt-1 h-xl">
                <Text className="text-xs font-bold text-status-partner">
                  Đối tác
                </Text>
                <View className="w-px h-sz-divider-sm bg-background-border" />
                <Text
                  className="flex-1 text-xs text-text"
                  numberOfLines={1}
                >
                  {job.company_name}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      <View className="gap-sm">
        <Text className="text-status-dangerDeep font-bold text-base leading-6">{job.salary || 'Thỏa thuận'}</Text>

        <View className="flex-row items-center gap-sm">
          <Icon name="BriefcaseBusiness" size={16} color={colors.darker} />
          <Text className="text-xs text-text-muted">{jobTypeLabel || 'Giúp việc, tạp vụ'}</Text>
        </View>

        <View className="flex-row items-center gap-sm">
          <Icon name="MapPin" size={16} color={colors.darker} />
          <Text className="text-xs text-text-muted" numberOfLines={1}>{job.location || 'Toàn quốc'}</Text>
        </View>

        <View className="flex-row items-center gap-sm">
          <ClockIcon width={16} height={16} color={colors.darker} />
          <Text className="text-xs text-text-muted">{timeAgo}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
});


