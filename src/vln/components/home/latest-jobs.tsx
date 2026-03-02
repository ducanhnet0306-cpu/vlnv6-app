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
  cardDynamic: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E3E3E5',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
});

export const JobCard = memo(({ job, onPress, jobTypeLabel }: { job: JobListItemDto; onPress: (id: string) => void; jobTypeLabel: string }) => {
  const isHot = Boolean(job.is_hot);
  const isUrgent = Boolean(job.is_urgent);
  const isCompany = job.is_company !== false;
  const showCompany = Boolean(job.company_name && isCompany);

  const handlePress = useCallback(() => {
    onPress(String(job.id));
  }, [onPress, job.id]);

  const getIndustryIcon = useCallback((name: string) => {
    const lower = (name || '').toLowerCase();
    if (lower.includes('bán hàng')) return 'ShoppingBag';
    if (lower.includes('tài xế') || lower.includes('lái xe')) return 'Car';
    if (lower.includes('shipper') || lower.includes('giao hàng')) return 'Bike';
    if (lower.includes('công nhân') || lower.includes('lao động')) return 'HardHat';
    if (lower.includes('bảo vệ') || lower.includes('an ninh')) return 'Shield';
    if (lower.includes('kế toán') || lower.includes('kiểm toán')) return 'Calculator';
    if (lower.includes('hành chính') || lower.includes('văn phòng')) return 'FileText';
    if (lower.includes('it') || lower.includes('phần mềm') || lower.includes('lập trình')) return 'Code';
    if (lower.includes('marketing') || lower.includes('truyền thông')) return 'Megaphone';
    if (lower.includes('xây dựng') || lower.includes('kiến trúc')) return 'Hammer';
    if (lower.includes('dịch vụ') || lower.includes('phục vụ')) return 'Coffee';
    return 'Briefcase';
  }, []);

  const getTimeAgo = useMemo(() => {
    const dateString = job.created_at;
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
  }, [job.created_at]);

  const HotBadge = useCallback(() => (
    <View className="bg-status-hot px-[10px] h-[20px] rounded-sz-sm flex-row items-center gap-xxs translate-y-xs">
      <Icon name="Sparkles" size={10} color={colors.white} fill={colors.white} />
      <Text className="text-white text-tiny font-bold" style={{ color: colors.white }}>Hot</Text>
    </View>
  ), []);

  const UrgentBadge = useCallback(() => (
    <View className="bg-status-urgent px-[10px] h-[20px] rounded-sz-sm flex-row items-center gap-xxs translate-y-xs">
      <Icon name="Zap" size={10} color={colors.warning} fill={colors.warning} />
      <Text className="text-white text-tiny font-bold" style={{ color: colors.white }}>Gấp</Text>
    </View>
  ), []);

  const hasBadges = isHot || isUrgent;
  const serviceTypes = job.service_ids ?? (typeof job.service_id === 'number' ? [job.service_id] : []);
  const serviceDisplay = getServiceCardDisplay(serviceTypes);
  
  const cardDynamicStyle = useMemo(() => ({
    backgroundColor: serviceDisplay.background,
    borderColor: serviceDisplay.borderColor,
  }), [serviceDisplay.background, serviceDisplay.borderColor]);

  const logoUri = job.company_image || job.company_logo || '';
  const fallbackImageUri = job.images && job.images.length > 0 ? job.images[0] : '';
  const industryIconName = getIndustryIcon(jobTypeLabel);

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
          <Icon name="Briefcase" size={14} color={colors.darker} />
          <Text className="text-xs text-text-muted">{jobTypeLabel || 'Giúp việc, tạp vụ'}</Text>
        </View>

        <View className="flex-row items-center gap-sm">
          <Icon name="MapPin" size={14} color={colors.darker} />
          <Text className="text-xs text-text-muted" numberOfLines={1}>{job.location || 'Toàn quốc'}</Text>
        </View>

        <View className="flex-row items-center gap-sm">
          <Icon name="Clock" size={14} color={colors.darker} />
          <Text className="text-xs text-text-muted">{getTimeAgo}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
});


