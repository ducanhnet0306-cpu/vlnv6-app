import React, { useMemo } from 'react';
import { TouchableOpacity, Image, ActivityIndicator, StyleSheet, LayoutChangeEvent } from 'react-native';
import { View, Text } from '@/components/ui/themed';
import { Icon } from '@/components/ui/icon';
import { useGetLatestJobsInfinite } from '@/hooks/services/use-latest-jobs-infinite';
import { JobListItemDto } from '@/types/job-dto';
import { QuickLinkDto } from '@/types/filter-dto';
import { useRouter } from 'expo-router';
import { PAGINATION } from '@/constants/api';
import { useGetFilterValues } from '@/hooks/services/use-filter-service';
import { getServiceCardDisplay } from '@/constants/service-display';

const buildJobTypeNameMap = (links: QuickLinkDto[] = []) => {
  const map = new Map<number, string>();
  links.forEach((item) => {
    if (item?.id && item?.name) {
      map.set(item.id, item.name);
    }
  });
  return map;
};

const getJobTypeLabel = (job: JobListItemDto, map: Map<number, string>) => {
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

type LatestJobsProps = {
  onScrollTopAnchorLayout?: (event: LayoutChangeEvent) => void;
};

export const LatestJobs = ({ onScrollTopAnchorLayout }: LatestJobsProps) => {
  const {
    data: latestJobsData,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useGetLatestJobsInfinite(PAGINATION.HOME_NEW_JOBS_LIMIT);

  const { data: quickLinks } = useGetFilterValues();
  const router = useRouter();
  const jobTypeNameById = useMemo(() => buildJobTypeNameMap(quickLinks || []), [quickLinks]);

  const latestJobs = latestJobsData?.items || [];

  if (isLoading) return <Text className="text-center py-5">Đang tải...</Text>;

  const handleJobPress = (job: JobListItemDto) => {
    router.push(`/jobs/detail/${job.id}/job` as any);
  };

  return (
    <View className="bg-white px-4 py-5 mb-5">
      <View className="flex-row justify-between items-center mb-4">
        <Text className="font-bold text-xl text-[#002999]">Việc làm mới nhất</Text>
        <TouchableOpacity
          className="flex-row items-center gap-1"
          onPress={() => router.push(`/jobs/[jobtype]?jobtype=tat-ca-viec-lam&sort=latest` as any)}
        >
          <Text className="text-xs font-normal text-[#0030B2]">Xem tất cả</Text>
          <Icon name="ChevronRight" size={12} color="#0030B2" />
        </TouchableOpacity>
      </View>

      <View className="gap-3">
        {latestJobs.map((job: JobListItemDto, index: number) => (
          <React.Fragment key={`${job.id}-${index}`}>
            <JobCard
              job={job}
              onPress={() => handleJobPress(job)}
              jobTypeLabel={getJobTypeLabel(job, jobTypeNameById)}
            />
            {index === 9 ? (
              <View onLayout={onScrollTopAnchorLayout} />
            ) : null}
          </React.Fragment>
        ))}
      </View>

      {hasNextPage && (
        <View className="mt-4 mb-2 items-center">
          <TouchableOpacity
            className="flex-row items-center gap-1 py-2"
            onPress={() => fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage ? (
              <ActivityIndicator size="small" color="#666" />
            ) : (
              <>
                <Text className="text-xs font-normal text-[#0030B2]">Xem thêm</Text>
                <Icon name="ChevronDown" size={12} color="#0030B2" />
              </>
            )}
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  jobTitleBase: {
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  jobTitleWithBadges: {
    lineHeight: 34,
  },
  jobTitleNoBadges: {
    lineHeight: 24,
  },
  cardDynamic: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E3E3E5',
  },
});

const JobCard = ({ job, onPress, jobTypeLabel }: { job: JobListItemDto; onPress: () => void; jobTypeLabel: string }) => {
  const isHot = Boolean(job.is_hot);
  const isUrgent = Boolean(job.is_urgent);
  const isCompany = job.is_company !== false;
  const showCompany = Boolean(job.company_name && isCompany);
  const showPartner = Boolean(job.is_partner && job.company_name);

  const getTimeAgo = (dateString: string) => {
    if (!dateString) return '';
    const created = new Date(dateString);
    const now = new Date();
    const diff = Math.max(0, now.getTime() - created.getTime());
    const sec = Math.floor(diff / 1000);
    if (sec < 60) return `${sec} giây trước`;
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min} phút trước`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr} giờ trước`;
    const day = Math.floor(hr / 24);
    return `${day} ngày trước`;
  };

  const HotBadge = () => (
    <View className="bg-[#D90000] px-[10px] h-[20px] rounded-[8px] flex-row items-center gap-[2px] translate-y-[3px]">
      <Icon name="Sparkles" size={10} color="#fff" fill="#fff" />
      <Text className="text-white text-[10px] font-bold">Hot</Text>
    </View>
  );

  const UrgentBadge = () => (
    <View className="bg-[#007536] px-[10px] h-[20px] rounded-[8px] flex-row items-center gap-[2px] translate-y-[3px]">
      <Icon name="Zap" size={10} color="#FFD700" fill="#FFD700" />
      <Text className="text-white text-[10px] font-bold">Gấp</Text>
    </View>
  );

  const hasBadges = isHot || isUrgent;
  const serviceTypes = job.service_ids ?? (typeof job.service_id === 'number' ? [job.service_id] : []);
  const serviceDisplay = getServiceCardDisplay(serviceTypes);
  const cardDynamicStyle = StyleSheet.create({
    card: {
      backgroundColor: serviceDisplay.background,
      borderColor: serviceDisplay.borderColor,
    },
  }).card;

  return (
    <TouchableOpacity
      className="p-4 rounded border mb-3"
      style={[styles.cardDynamic, cardDynamicStyle]}
      onPress={onPress}
    >
      <View className="flex-row gap-3 mb-2 items-start">
        <View className="w-[77px] h-[77px] rounded border border-[#E3E3E5] overflow-hidden bg-white items-center justify-center">
          {job.images && job.images.length > 0 ? (
            <Image source={{ uri: job.images[0] }} className="w-full h-full" resizeMode="cover" />
          ) : job.company_logo ? (
            <Image source={{ uri: job.company_logo }} className="w-full h-full" resizeMode="contain" />
          ) : (
            <Icon name="Briefcase" size={32} color="#eee" />
          )}
        </View>

        <View className="flex-1">
          <View>
            <Text
              className="text-base font-bold text-[#333]"
              numberOfLines={3}
              style={[styles.jobTitleBase, hasBadges ? styles.jobTitleWithBadges : styles.jobTitleNoBadges]}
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
              <Text className="text-sm mt-1 font-bold" numberOfLines={1}>
                {showPartner ? <Text className="text-orange-500">Đối tác </Text> : null}
                <Text className="text-[#212325] font-normal">
                  {showPartner ? `| ${job.company_name}` : job.company_name}
                </Text>
              </Text>
            ) : null}
          </View>
        </View>
      </View>

      <View className="gap-2">
        <Text className="text-[#BF1D28] font-bold text-base leading-6">{job.salary || 'Thỏa thuận'}</Text>

        <View className="flex-row items-center gap-2">
          <View className="opacity-70">
            <Icon name="UserRound" size={16} color="#64646D" />
          </View>
          <Text className="text-xs text-[#64646D] leading-[18px]">{jobTypeLabel || 'Giúp việc, tạp vụ'}</Text>
        </View>

        <View className="flex-row items-center gap-4">
          <View className="flex-row items-center gap-1">
            <Icon name="Clock" size={14} color="#999" />
            <Text className="text-xs text-[#64646D] leading-[18px]">{getTimeAgo(job.created_at)}</Text>
          </View>
          <View className="flex-row items-center gap-1 flex-1">
            <Icon name="MapPin" size={14} color="#999" />
            <Text className="text-xs text-[#64646D] leading-[18px]" numberOfLines={1}>{job.location || 'Toàn quốc'}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};


