import React, { useState, useMemo, useCallback, forwardRef, useImperativeHandle } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, FlatList, Pressable, ImageBackground } from 'react-native';
import { Icon } from '@/components/ui/icon';
import { LiveAreaFill } from '@/components/icons/live-area';
import colors from '@/constants/colors';
import { useRouter } from 'expo-router';
import { QuickLinkDto } from '@/types/filter-dto';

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
    }
  }));

  const industryOptions = useMemo(() => {
    const source = quickLinks || [];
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
      pathname: '/cv',
      params: {
        fullName: profileName.trim(),
        industryName: selectedIndustry || '',
      },
    } as any);
  }, [profileName, router, selectedIndustry]);

  return (
    <View>
      <View className="h-2xl bg-background-band" />
      <View className="bg-white">
        <ImageBackground
          source={require('@/assets/images/bg-taohoso.png')}
          className="px-4 py-4"
          resizeMode="cover"
        >
          <View className="gap-4">
            <View className="gap-1">
              <Text className="text-[18px] font-bold leading-[26px] text-[#222222]">
                Tạo hồ sơ miễn phí - Cơ hội việc làm trong tầm tay!
              </Text>
              <Text className="text-[12px] leading-[16px] text-[#717171]">
                Hoàn thiện hồ sơ chỉ trong vài bước đơn giản để nhanh chóng tiếp cận nhiều nhà tuyển dụng và gia tăng cơ hội việc làm phù hợp
              </Text>
            </View>

            <TextInput
              value={profileName}
              onChangeText={setProfileName}
              placeholder="Họ tên"
              placeholderTextColor="#9CA3AF"
              className="h-[40px] rounded-lg border border-[#E5E7EB] bg-white px-2 text-sm text-[#1A1B23]"
            />

            <TouchableOpacity
              className="h-[40px] flex-row items-center justify-between rounded-lg border border-[#E5E7EB] bg-white pl-4 pr-2"
              activeOpacity={0.8}
              onPress={handleOpenIndustryModal}
            >
              <Text className={`flex-1 text-sm ${selectedIndustry ? 'text-[#1A1B23]' : 'text-[#9CA3AF]'}`}>
                {selectedIndustry || 'Ngành nghề'}
              </Text>
              <LiveAreaFill width={20} height={20} color={colors.brandBright} />
            </TouchableOpacity>

            <TouchableOpacity
              className="h-[32px] w-[129px] items-center justify-center rounded-full bg-[#0A84FF]"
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
              <Text className="text-2xl font-bold text-[#111827]">Chọn ngành nghề</Text>
              <TouchableOpacity onPress={handleCloseIndustryModal}>
                <Icon name="X" size={24} color="#111827" />
              </TouchableOpacity>
            </View>

            <View className="mb-3 flex-row items-center rounded-full border border-[#E5E7EB] bg-white px-3">
              <TextInput
                value={industrySearch}
                onChangeText={setIndustrySearch}
                placeholder="Tìm kiếm"
                placeholderTextColor="#9CA3AF"
                className="h-[44px] flex-1 text-base text-[#1A1B23]"
              />
              <Icon name="Search" size={20} color="#374151" />
            </View>

            <FlatList
              data={filteredIndustryOptions}
              keyExtractor={(item) => item}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                const isSelected = selectedIndustry === item;
                return (
                  <TouchableOpacity
                    className="flex-row items-center justify-between border-b border-[#F3F4F6] py-3"
                    onPress={() => handleSelectIndustry(item)}
                  >
                    <Text className={`text-[16px] ${isSelected ? 'font-semibold text-[#0A84FF]' : 'text-[#1F2937]'}`}>
                      {item}
                    </Text>
                    {isSelected ? <Icon name="Check" size={18} color="#0A84FF" /> : null}
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={(
                <View className="items-center py-8">
                  <Text className="text-base text-[#9CA3AF]">Không tìm thấy ngành nghề phù hợp</Text>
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
