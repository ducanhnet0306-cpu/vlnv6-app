import React, { useState, useMemo, useCallback, forwardRef, useImperativeHandle } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, FlatList, Pressable, ImageBackground } from 'react-native';
import { Icon } from '@/components/ui/icon';
import { LiveAreaFill } from '@/components/icons/live-area';
import colors from '@/constants/colors';
import { HOME_DEFAULT_JOBTYPE_SLUG } from '@/constants/home';
import { useRouter } from 'expo-router';
import { QuickLinkDto } from '@/types/filter-dto';

const INDUSTRY_ROW_HEIGHT = 49;
const CREATE_PROFILE_BACKGROUND = require('@/assets/images/bg-taohoso.png');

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
  const [industrySearch, setIndustrySearch] = useState('');

  useImperativeHandle(ref, () => ({
    reset: () => {
      setProfileName('');
      setSelectedIndustry(null);
      setIndustrySearch('');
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

  const filteredIndustryOptions = useMemo(() => {
    const needle = industrySearch.trim().toLowerCase();
    if (!needle) return industryOptions;
    return industryOptions.filter((item) => item.toLowerCase().includes(needle));
  }, [industryOptions, industrySearch]);

  const handleOpenIndustryModal = useCallback(() => {
    setIndustrySearch('');
    setIndustryModalVisible(true);
  }, []);

  const handleCloseIndustryModal = useCallback(() => {
    setIndustryModalVisible(false);
    setIndustrySearch('');
  }, []);

  const handleSelectIndustry = useCallback((industry: string) => {
    setSelectedIndustry(industry);
    setIndustryModalVisible(false);
    setIndustrySearch('');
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

  const keyExtractor = useCallback((item: string) => item, []);

  const getItemLayout = useCallback((_: ArrayLike<string> | null | undefined, index: number) => ({
    length: INDUSTRY_ROW_HEIGHT,
    offset: INDUSTRY_ROW_HEIGHT * index,
    index,
  }), []);

  const renderIndustryItem = useCallback(({ item }: { item: string }) => {
    const isSelected = selectedIndustry === item;
    return (
      <TouchableOpacity
        className="flex-row items-center justify-between border-b border-background-gray py-3"
        onPress={() => handleSelectIndustry(item)}
      >
        <Text className={`text-[16px] ${isSelected ? 'font-semibold text-primary' : 'text-text-dark'}`}>
          {item}
        </Text>
        {isSelected ? <Icon name="Check" size={18} color={colors.primary} /> : null}
      </TouchableOpacity>
    );
  }, [handleSelectIndustry, selectedIndustry]);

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

      <Modal
        visible={industryModalVisible}
        animationType="slide"
        transparent
        onRequestClose={handleCloseIndustryModal}
      >
        <View className="flex-1 justify-end bg-black/20">
          <Pressable className="flex-1" onPress={handleCloseIndustryModal} />
          <View className="max-h-[88%] rounded-t-3xl bg-white px-4 pt-4 pb-6">
            <View className="mb-3 flex-row items-center justify-between">
              <View className="w-6" />
              <Text className="text-2xl font-bold text-text-dark">Chọn ngành nghề</Text>
              <TouchableOpacity onPress={handleCloseIndustryModal}>
                <Icon name="X" size={24} color={colors.text.dark} />
              </TouchableOpacity>
            </View>

            <View className="mb-3 flex-row items-center rounded-full border border-border-surface bg-white px-3">
              <TextInput
                value={industrySearch}
                onChangeText={setIndustrySearch}
                placeholder="Tìm kiếm"
                placeholderTextColor={colors.text.placeholder}
                className="h-[44px] flex-1 text-base text-text-dark"
              />
              <Icon name="Search" size={20} color={colors.text.dark} />
            </View>

            <FlatList
              data={filteredIndustryOptions}
              keyExtractor={keyExtractor}
              keyboardShouldPersistTaps="handled"
              renderItem={renderIndustryItem}
              getItemLayout={getItemLayout}
              initialNumToRender={12}
              maxToRenderPerBatch={12}
              windowSize={8}
              removeClippedSubviews
              ListEmptyComponent={(
                <View className="items-center py-8">
                  <Text className="text-base text-text-placeholder">Không tìm thấy ngành nghề phù hợp</Text>
                </View>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
});

CreateProfileSection.displayName = 'CreateProfileSection';
