import { useMemo, useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { QuickLinkDto } from '@/types/filter-dto';
import { DEFAULT_CATEGORY_ID, DEFAULT_SUBCATEGORY_ID } from '@/constants/api';
import { userService } from '@/services/user-service';
import { jobService } from '@/services/job-service';
import { HomeJobsListResponse } from '@/lib/utils/home-jobs';
import { JobItem } from '@/types/job-dto';

type UnknownRecord = Record<string, unknown>;

type UseHomeCreateProfileParams = {
  quickLinks: QuickLinkDto[];
  isAuthenticated: boolean;
  token: string | null;
  user: unknown;
};

const asRecord = (value: unknown): UnknownRecord | null => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as UnknownRecord;
};

const getBooleanField = (source: UnknownRecord | null | undefined, keys: string[]) => {
  if (!source) return undefined;
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'boolean') return value;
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

const getNumberField = (source: UnknownRecord | null | undefined, keys: string[]) => {
  if (!source) return undefined;
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      const normalized = Number(value);
      if (Number.isFinite(normalized)) return normalized;
    }
  }
  return undefined;
};

const getArrayFieldLength = (source: UnknownRecord | null | undefined, keys: string[]) => {
  if (!source) return undefined;
  for (const key of keys) {
    const value = source[key];
    if (Array.isArray(value)) return value.length;
  }
  return undefined;
};

const extractHasCv = (payload: unknown): boolean | undefined => {
  const payloadRecord = asRecord(payload);
  const root = asRecord(payloadRecord?.data) ?? payloadRecord;
  const candidates = [
    root,
    asRecord(root?.data),
    asRecord(root?.user),
    asRecord(root?.profile),
    asRecord(root?.jobseeker),
  ].filter((item): item is UnknownRecord => Boolean(item));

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
    if (typeof booleanValue === 'boolean') return booleanValue;

    const countValue = getNumberField(source, countKeys);
    if (typeof countValue === 'number') return countValue > 0;

    const listLength = getArrayFieldLength(source, listKeys);
    if (typeof listLength === 'number') return listLength > 0;

    for (const key of objectKeys) {
      const value = source[key];
      if (value && typeof value === 'object') return true;
    }
  }

  return undefined;
};

const getUserValue = (user: unknown, key: 'id' | 'phone') => {
  const userRecord = asRecord(user);
  const value = userRecord?.[key];
  if (typeof value === 'string' || typeof value === 'number') return value;
  return undefined;
};

export const useHomeCreateProfile = ({
  quickLinks,
  isAuthenticated,
  token,
  user,
}: UseHomeCreateProfileParams) => {
  const [profileName, setProfileName] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);
  const [industryModalVisible, setIndustryModalVisible] = useState(false);
  const userId = getUserValue(user, 'id');
  const userPhone = getUserValue(user, 'phone');

  const industryOptions = useMemo(() => {
    const map = new Map<string, string>();
    quickLinks.forEach((item) => {
      const name = item.name?.trim();
      if (!name) return;
      if (!map.has(name.toLowerCase())) {
        map.set(name.toLowerCase(), name);
      }
    });
    return Array.from(map.values());
  }, [quickLinks]);

  const { data: selfProfile } = useQuery({
    queryKey: ['home-self-profile', isAuthenticated, token, userId, userPhone],
    queryFn: () => userService.self<unknown>(),
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  });

  const hasCvFromProfile = useMemo(() => extractHasCv(selfProfile), [selfProfile]);

  const { data: suitablePreview } = useQuery({
    queryKey: ['home-suitable-preview', isAuthenticated, token, userId, userPhone],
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
    if (typeof suitablePreview?.total === 'number') return suitablePreview.total > 0;
    if (Array.isArray(suitablePreview?.items)) return suitablePreview.items.length > 0;
    return undefined;
  }, [isAuthenticated, suitablePreview]);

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

  const reset = useCallback(() => {
    setProfileName('');
    setSelectedIndustry(null);
    setIndustryModalVisible(false);
  }, []);

  return {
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
  };
};
