import { LiveAreaFill } from '@/components/icons/live-area';
import { SelectionModal } from '@/components/listing/selection-modal';
import colors from '@/constants/colors';
import { HOME_DEFAULT_JOBTYPE_SLUG } from '@/constants/home';
import { QuickLinkDto } from '@/types/filter-dto';
import { useRouter } from 'expo-router';
import React, { forwardRef, useCallback, useImperativeHandle, useMemo, useState } from 'react';
import { ImageBackground, Text, TextInput, TouchableOpacity, View } from 'react-native';
const CREATE_PROFILE_BACKGROUND = require('@/assets/images/taohs.png');

interface CreateProfileSectionProps {
  quickLinks: QuickLinkDto[];
}

export interface CreateProfileSectionRef {
  reset: () => void;
}

export const CreateProfileSection = forwardRef<CreateProfileSectionRef, CreateProfileSectionProps>(({ quickLinks }, ref) => {
  const router = useRouter();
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

  const handleCreateProfile = useCallback(() => {
    router.push({
      pathname: '/jobs/[jobtype]',
      params: {
        jobtype: HOME_DEFAULT_JOBTYPE_SLUG,
        mode: 'suitable',
      },
    });
  }, [router]);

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
