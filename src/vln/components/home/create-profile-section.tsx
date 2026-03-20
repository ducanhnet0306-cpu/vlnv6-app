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
import { useQuery } from '@tanstack/react-query';
import React, { forwardRef, useCallback, useImperativeHandle, useMemo, useState } from 'react';
import { ImageBackground, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { HomeJobsListResponse } from '@/lib/utils/home-jobs';
import { normalizeJob } from '@/lib/utils/normalize-job';
import { jobService } from '@/services/job-service';
import { userService } from '@/services/user-service';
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

const getBooleanField = (source: Record<string, any> | null | undefined, keys: string[]) => {
  if (!source) return undefined;
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'boolean') {
      return value;
    }
    if (typeof value === 'number') {
      if (value === 1) return true;
      if (value === 0) return false;
    }
    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      if (normalized === 'true' || normalized === '1') return true;
      if (normalized === 'false' || normalized === '0') return false;
    }
  }
  return undefined;
};

const getNumberField = (source: Record<string, any> | null | undefined, keys: string[]) => {
  if (!source) return undefined;
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'number') {
      return value;
    }
    if (typeof value === 'string') {
      const normalized = Number(value);
      if (Number.isFinite(normalized)) {
        return normalized;
      }
    }
  }
  return undefined;
};

const getArrayFieldLength = (source: Record<string, any> | null | undefined, keys: string[]) => {
  if (!source) return undefined;
  for (const key of keys) {
    const value = source[key];
    if (Array.isArray(value)) {
      return value.length;
    }
  }
  return undefined;
};

const extractHasCv = (payload: any): boolean | undefined => {
  const root = payload?.data ?? payload;
  const candidates = [root, root?.data, root?.user, root?.profile, root?.jobseeker]
    .filter((item): item is Record<string, any> => Boolean(item && typeof item === 'object'));

  const boolKeys = [
    'has_cv',
    'hasCv',
    'has_profile',
    'hasProfile',
    'has_profile_cv',
    'hasProfileCv',
    'is_cv_created',
    'isCvCreated',
    'is_profile_created',
    'isProfileCreated',
  ];
  const countKeys = ['cv_count', 'cvCount', 'profile_count', 'profileCount', 'resume_count', 'resumeCount'];
  const listKeys = ['cvs', 'cv_list', 'cvList', 'resumes', 'profiles', 'job_profiles', 'jobProfiles'];
  const objectKeys = ['cv', 'resume', 'profile_cv', 'profileCv', 'candidate_profile', 'candidateProfile'];

  for (const source of candidates) {
    const booleanValue = getBooleanField(source, boolKeys);
    if (typeof booleanValue === 'boolean') {
      return booleanValue;
    }

    const countValue = getNumberField(source, countKeys);
    if (typeof countValue === 'number') {
      return countValue > 0;
    }

    const listLength = getArrayFieldLength(source, listKeys);
    if (typeof listLength === 'number') {
      return listLength > 0;
    }

    for (const key of objectKeys) {
      const value = source[key];
      if (value && typeof value === 'object') {
        return true;
      }
    }
  }

  return undefined;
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
  const [profileName, setProfileName] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);
  const [industryModalVisible, setIndustryModalVisible] = useState(false);

  useImperativeHandle(ref, () => ({
    reset: () => {
      setProfileName('');
      setSelectedIndustry(null);
      setIndustryModalVisible(false);
    }
  }));

  const industryOptions = useMemo(() => {
    const source = quickLinks;
    const map = new Map<string, string>();
    source.forEach((item) => {
      const name = item.name?.trim();
      if (!name) return;
      if (!map.has(name.toLowerCase())) {
        map.set(name.toLowerCase(), name);
      }
    });
    return Array.from(map.values());
  }, [quickLinks]);

  const handleOpenIndustryModal = useCallback(() => {
    setIndustryModalVisible(true);
  }, []);

  const handleCloseIndustryModal = useCallback(() => {
    setIndustryModalVisible(false);
  }, []);

  const handleSelectIndustry = useCallback((industry: string) => {
    setSelectedIndustry(industry);
    setIndustryModalVisible(false);
  }, []);

  const { data: selfProfile } = useQuery({
    queryKey: ['home-self-profile', isAuthenticated, token, user?.id, user?.phone],
    queryFn: () => userService.self<any>(),
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  });

  const hasCvFromProfile = useMemo(() => extractHasCv(selfProfile), [selfProfile]);

  const { data: suitablePreview } = useQuery({
    queryKey: ['home-suitable-preview', isAuthenticated, token, user?.id, user?.phone],
    queryFn: () => jobService.getSuitableJobs<HomeJobsListResponse<JobItem>>({
      offset: 0,
      limit: 1,
      category_id: DEFAULT_CATEGORY_ID,
      subcategory_id: DEFAULT_SUBCATEGORY_ID,
    }),
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  });

  const hasCv = useMemo(() => {
    if (!isAuthenticated) return false;
    if (hasCvFromProfile === true) return true;
    if (hasCvFromProfile === false) return false;
    if (typeof suitablePreview?.total === 'number') return suitablePreview.total > 0;
    return (suitablePreview?.items?.length ?? 0) > 0;
  }, [hasCvFromProfile, isAuthenticated, suitablePreview]);

  const hasSuitableJobs = useMemo(() => {
    if (!isAuthenticated) return undefined;
    if (typeof suitablePreview?.total === 'number') {
      return suitablePreview.total > 0;
    }
    if (Array.isArray(suitablePreview?.items)) {
      return suitablePreview.items.length > 0;
    }
    return undefined;
  }, [isAuthenticated, suitablePreview]);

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
              <Text className="text-[18px] font-bold leading-[26px] text-text-dark">
                Tạo hồ sơ miễn phí - Cơ hội việc làm trong tầm tay!
              </Text>
              <Text className="text-[12px] leading-[16px] text-text-darker">
                Hoàn thiện hồ sơ chỉ trong vài bước đơn giản để nhanh chóng tiếp cận nhiều nhà tuyển dụng và gia tăng cơ hội việc làm phù hợp
              </Text>
            </View>

            <TextInput
              value={profileName}
              onChangeText={setProfileName}
              placeholder="Họ tên"
              placeholderTextColor={colors.text.placeholder}
              className="h-[40px] rounded-lg border border-border-surface bg-white px-2 text-sm text-text-dark"
            />

            <TouchableOpacity
              className="h-[40px] flex-row items-center justify-between rounded-lg border border-border-surface bg-white pl-4 pr-2"
              activeOpacity={0.8}
              onPress={handleOpenIndustryModal}
            >
              <Text className={`flex-1 text-sm ${selectedIndustry ? 'text-text-dark' : 'text-text-placeholder'}`}>
                {selectedIndustry || 'Ngành nghề'}
              </Text>
              <LiveAreaFill width={20} height={20} color={colors.brandBright} />
            </TouchableOpacity>

            <TouchableOpacity
              className="h-[32px] w-[129px] items-center justify-center rounded-full bg-primary"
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
