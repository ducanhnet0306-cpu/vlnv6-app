import { LiveAreaFill } from '@/components/icons/live-area';
import { JobCard, getJobTypeLabel } from '@/components/home/latest-jobs';
import { JobsPage, JobsPageParam, JobsHorizontalSection } from '@/components/home/jobs-horizontal-section';
import { SelectionModal } from '@/components/listing/selection-modal';
import { toast } from '@/components/ui/toast';
import { DEFAULT_CATEGORY_ID, DEFAULT_SUBCATEGORY_ID } from '@/constants/api';
import colors from '@/constants/colors';
import {
  HOME_DEFAULT_JOBTYPE_SLUG,
  HOME_SECTION_QUERY_KEYS,
} from '@/constants/home';
import { useAuthStore } from '@/store/use-auth-store';
import { QuickLinkDto } from '@/types/filter-dto';
import { JobItem, JobListItemDto } from '@/types/job-dto';
import { useRouter } from 'expo-router';
import React, { forwardRef, useCallback, useImperativeHandle } from 'react';
import { ImageBackground, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { HomeJobsListResponse } from '@/lib/utils/home-jobs';
import { normalizeJob } from '@/lib/utils/normalize-job';
import { jobService } from '@/services/job-service';
import { useHomeCreateProfile } from '@/hooks/use-home-create-profile';
const CREATE_PROFILE_BACKGROUND = require('@/assets/images/taohs.png');

interface CreateProfileSectionProps {
  quickLinks: QuickLinkDto[];
  onJobPress: (job: JobListItemDto) => void;
  jobTypeNameById: Map<number, string>;
  refreshKey?: number;
}

export interface CreateProfileSectionRef {
  reset: () => void;
}

const FEATURE_IN_DEVELOPMENT_MESSAGE = 'Tính năng sắp ra mắt. Vui lòng thử lại sau.';
const SUITABLE_VIEW_ALL_PARAMS = {
  jobtype: HOME_DEFAULT_JOBTYPE_SLUG,
  mode: 'suitable' as const,
};

export const CreateProfileSection = forwardRef<CreateProfileSectionRef, CreateProfileSectionProps>(({
  quickLinks,
  onJobPress,
  jobTypeNameById,
  refreshKey,
}, ref) => {
  const router = useRouter();
  const { isAuthenticated, token, user } = useAuthStore(useShallow((state) => ({
    isAuthenticated: state.isAuthenticated,
    token: state.token,
    user: state.user,
  })));
  const {
    profileName,
    setProfileName,
    selectedIndustry,
    industryModalVisible,
    industryOptions,
    hasCv,
    hasSuitableJobs,
    handleOpenIndustryModal,
    handleCloseIndustryModal,
    handleSelectIndustry,
    reset,
  } = useHomeCreateProfile({
    quickLinks,
    isAuthenticated,
    token,
    user,
  });

  useImperativeHandle(ref, () => ({
    reset,
  }), [reset]);

  const fetchSuitablePage = useCallback(async ({ offset, limit }: JobsPageParam): Promise<JobsPage> => {
    const payload = await jobService.getSuitableJobs<HomeJobsListResponse<JobItem>>({
      offset,
      limit,
      category_id: DEFAULT_CATEGORY_ID,
      subcategory_id: DEFAULT_SUBCATEGORY_ID,
    });
    return {
      items: (payload?.items ?? []).map(normalizeJob),
      total: payload?.total,
    };
  }, []);

  const handleCreateProfile = useCallback(() => {
    if (!isAuthenticated) {
      router.push('/(auth)/login');
      return;
    }

    if (hasCv) {
      router.push({
        pathname: '/jobs/[jobtype]',
        params: {
          ...SUITABLE_VIEW_ALL_PARAMS,
        },
      });
      return;
    }

    toast.info(FEATURE_IN_DEVELOPMENT_MESSAGE);
  }, [hasCv, isAuthenticated, router]);

  if (isAuthenticated && hasSuitableJobs === false) {
    return null;
  }

  if (isAuthenticated && hasCv) {
    return (
      <View>
        <View className="h-2xl bg-background-band" />
        <JobsHorizontalSection
          sectionId="suitable-jobs"
          title="Việc làm đề xuất theo CV"
          viewAllParams={SUITABLE_VIEW_ALL_PARAMS}
          queryKey={HOME_SECTION_QUERY_KEYS.suitableJobsHorizontal}
          refreshKey={refreshKey}
          jobTypeNameById={jobTypeNameById}
          onJobPress={onJobPress}
          getJobTypeLabel={getJobTypeLabel}
          CardComponent={JobCard}
          fetchPage={fetchSuitablePage}
        />
      </View>
    );
  }

  return (
    <View>
      <View className="h-2xl bg-background-band" />
      <View className="bg-white">
        <ImageBackground
          source={CREATE_PROFILE_BACKGROUND}
          className="px-4 py-4"
          resizeMode="cover"
        >
          <View className="gap-4">
            <View className="gap-1">
              <Text className="text-lg font-bold leading-[26px] text-text-dark">
                Tạo hồ sơ miễn phí - Cơ hội việc làm trong tầm tay!
              </Text>
              <Text className="text-xs leading-[16px] text-text-darker">
                Hoàn thiện hồ sơ chỉ trong vài bước đơn giản để nhanh chóng tiếp cận nhiều nhà tuyển dụng và gia tăng cơ hội việc làm phù hợp
              </Text>
            </View>

            <TextInput
              value={profileName}
              onChangeText={setProfileName}
              placeholder="Họ tên"
              placeholderTextColor={colors.text.placeholder}
              className="h-sz-control-base rounded-lg border border-border-surface bg-white px-2 text-sm text-text-dark"
            />

            <TouchableOpacity
              className="h-sz-control-base flex-row items-center justify-between rounded-lg border border-border-surface bg-white pl-4 pr-2"
              activeOpacity={0.8}
              onPress={handleOpenIndustryModal}
            >
              <Text className={`flex-1 text-sm ${selectedIndustry ? 'text-text-dark' : 'text-text-placeholder'}`}>
                {selectedIndustry || 'Ngành nghề'}
              </Text>
              <LiveAreaFill width={20} height={20} color={colors.brandBright} />
            </TouchableOpacity>

            <TouchableOpacity
              className="h-sz-control-xs w-[129px] items-center justify-center rounded-full bg-primary"
              activeOpacity={0.85}
              onPress={handleCreateProfile}
            >
              <Text className="text-[13px] font-bold text-white">Tạo hồ sơ</Text>
            </TouchableOpacity>
          </View>
        </ImageBackground>
      </View>

      <SelectionModal
        visible={industryModalVisible}
        onClose={handleCloseIndustryModal}
        title="Ngành nghề"
        items={industryOptions}
        selectedItem={selectedIndustry}
        onSelect={handleSelectIndustry}
        searchPlaceholder="Tìm Ngành nghề"
      />
    </View>
  );
});

CreateProfileSection.displayName = 'CreateProfileSection';
