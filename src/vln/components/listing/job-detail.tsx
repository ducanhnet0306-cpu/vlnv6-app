import React, { useCallback, useMemo, useState, useEffect } from 'react';
import { ActivityIndicator, Image, ImageBackground, Linking, Pressable, ScrollView, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import RenderHTML from 'react-native-render-html';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { toast } from '@/components/ui/toast';
import { Text, View } from '@/components/ui/themed';
import { useGetJob } from '@/hooks/services/use-job-service';
import { Icon, IconButton } from '@/components/ui/icon';
import colors from '@/constants/colors';
import { Link, useRouter } from 'expo-router';
import { HuyChuongIcon } from '../icons/huy-chuong';
import { WarningIcon } from '../icons/warning';
import { getEncryptedPhone } from '@/lib/utils/encrypt-phone';
import { useGetCommonConfig } from '@/hooks/services/use-common-config-service';
import getCommonConfigName from '@/lib/utils/common-config';

export default function JobDetail({ jobId }: { jobId: string }) {
  const { width } = useWindowDimensions();
  const { data: job, isLoading } = useGetJob(jobId);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const source = useMemo(() => ({ html: job?.body || '' }), [job?.body]);

  const org = job?.organization;
  const companyLogoSource = org?.logo ? { uri: org.logo } : require("@/assets/images/winmart.png");
  const [orgSizeName, setOrgSizeName] = useState<string | undefined>(undefined);
  const [industryText, setIndustryText] = useState<string | undefined>(undefined);
  const { data: commonConfig } = useGetCommonConfig();
  const addressText = org?.address || job?.merge_address || 'Đang cập nhật';
  const priceText = job?.price_display || 'Thương lượng';
  const updatedText = job?.publish_display || 'Đang cập nhật';
  const locationText = job?.location || job?.merge_address || 'Đang cập nhật';
  const companyText = job?.organization?.name || job?.job_company_name || job?.contact_name || 'Đang cập nhật';

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!commonConfig || !org) return;

      // Xử lý quy mô công ty
      const sizeName = await getCommonConfigName('org_sizes', org.org_size, commonConfig);
      console.log("Size Name:", sizeName);
      if (mounted) setOrgSizeName(sizeName ?? undefined);

      // Xử lý ngành nghề công ty
      if (Array.isArray(org.industry_ids) && org.industry_ids.length) {
        const names = await Promise.all(
          org.industry_ids.map((id) => getCommonConfigName('org_industries', id, commonConfig)),
        );
        const filtered = names.filter(Boolean) as string[];
        console.log("Industry Names:", filtered);
        if (mounted) setIndustryText(filtered.length ? filtered.join(', ') : undefined);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [commonConfig, org]);


  const images = useMemo(() => {
    if (!job?.images) return [];
    return job.images
      .map((image) => image.url || image.thumb_url)
      .filter(Boolean) as string[];
  }, [job?.images]);

  if (isLoading) return (
    <View className="flex-1 bg-white items-center justify-center">
      <ActivityIndicator size="large" color="#0037CD" />
      <Text className="text-sm text-[#717375] mt-3">Đang tải dữ liệu...</Text>
    </View>
  );

  return (
    <View className="flex-1 bg-white">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        className="flex-1"
        nestedScrollEnabled
      >
        {/* Back button */}
        <View className='flex-row items-center justify-between p-3'>
          <TouchableOpacity
            className="w-5 h-5 p-[2] items-center justify-center"
            onPress={() => router.back()}
          >
            <Icon name="ChevronLeft" size={22} color="#000000" strokeWidth={2.5} />
          </TouchableOpacity>
          <Text className='text-[#262626] text-base font-bold'>Chi tiết tin đăng</Text>
          <View className='w-5 h-5 p-[2] items-center justify-center'></View>
        </View>

        {/* Hero summary */}
        <View className="flex-col bg-white gap-4 p-4 self-stretch items-start border-t-[0.5px] border-[#d0d2d6] " style={styles.heroShadow}>
          <View className='flex-col flex-1 gap-2 items-start self-stretch'>
            <View className="flex-row items-start justify-between gap-2">
              <Text className="flex-1 text-base font-bold text-[#212325]" numberOfLines={3}>
                {job?.title}
              </Text>
            </View>

            <Text className="text-[#64646D] text-base" numberOfLines={1}>{companyText}</Text>

            <Text className="text-[#BF1D28] text-base font-bold">{priceText}</Text>

            <View className="flex-row items-center gap-3">
              <View className="flex-row items-center gap-1">
                <Icon name="Clock" size={14} color={colors.default} />
                <Text size="xs" className="text-[#595959] text-[12px]">{updatedText}</Text>
              </View>
              <View className="flex-row items-center gap-1">
                <Icon name="MapPin" size={14} color={colors.default} />
                <Text size="xs" className="text-[#595959] text-[12px]" numberOfLines={1}>{locationText}</Text>
              </View>
            </View>
          </View>

        </View>

        {/* Divider */}
        <View className="h-2 bg-[#f5f7f9]" />

        {/* Basic info */}
        <View className="px-4 py-4 bg-white border-b border-[#cfd1d6]">
          <Text className="text-base font-bold text-[#000000] mb-3">Thông tin cơ bản</Text>

          <View className='flex-col gap-3'>
            <View className="flex-row items-center gap-2 py-2">
              <Icon name="BriefcaseBusiness" size={15} color={colors.darkest} />
              <Text className="text-black text-sm font-normal">Ngành nghề:</Text>
              <Text className="text-black text-sm font-normal">{job?.job_contract_type_name || 'Đang cập nhật'}</Text>
            </View>
            <View className="flex-row items-center gap-2 py-2">
              <Icon name="GraduationCap" size={15} color={colors.darkest} />
              <Text className="text-black text-sm font-normal">Học vấn:</Text>
              <Text className="text-black text-sm font-normal">{job?.job_education_name || 'Đang cập nhật'}</Text>
            </View>
            <View className="flex-row items-center gap-2 py-2">
              <Icon name="Layers" size={15} color={colors.darkest} />
              <Text className="text-black text-sm font-normal">Loại công việc:</Text>
              <Text className="text-black text-sm font-normal">{job?.job_contract_type_name || 'Đang cập nhật'}</Text>
            </View>
            <View className="flex-row items-center gap-2 py-2">
              <Icon name="CalendarDays" size={15} color={colors.darkest} />
              <Text className="text-black text-sm font-normal">Độ tuổi:</Text>
              <Text className="text-black text-sm font-normal">
                {job?.job_min_age && job?.job_max_age
                  ? `${job.job_min_age}-${job.job_max_age} tuổi`
                  : 'Không yêu cầu'}
              </Text>
            </View>
            <View className="flex-row items-center gap-2 py-2">
              <Icon name="VenusAndMars" size={15} color={colors.darkest} />
              <Text className="text-black text-sm font-normal">Giới tính:</Text>
              <Text className="text-black text-sm font-normal">
                {job?.job_gender === 1 ? 'Nam' : job?.job_gender === 2 ? 'Nữ' : 'Không yêu cầu'}
              </Text>
            </View>
            <View className="flex-row items-center gap-2 py-2">
              <Icon name="Star" size={15} color={colors.darkest} />
              <Text className="text-black text-sm font-normal">Kinh nghiệm:</Text>
              <Text className="text-black text-sm font-normal">{job?.job_experience_name || 'Không yêu cầu'}</Text>
            </View>
            <View className="flex-row items-center gap-2 py-2">
              <Icon name="UsersRound" size={15} color={colors.darkest} />
              <Text className="text-black text-sm font-normal">Mức lương:</Text>
              <Text className="text-black text-sm font-normal">{job?.job_salary_type_name || 'Thương lượng'}</Text>
            </View>
          </View>
        </View>

        {/* Divider */}
        <View className="h-[0.2px] bg-[#ECEDEF] mb-6" />

        {/* Benefits */}
        {job?.benefits_display && job.benefits_display.length > 0 && (
          <View className="p-4 bg-[#F8F4FF] gap-2">
            <View className="flex-row items-center gap-2">
              <HuyChuongIcon width={24} height={24} />
              <Text className="text-sm font-bold text-[#212325]">Đãi ngộ hấp dẫn</Text>
            </View>
            <View className='flex-col'>
              {job.benefits_display.map((benefit, index) => (
                <View key={index} className="flex-row items-start gap-2 py-1">
                  <View className="w-1 h-1 rounded-full bg-[#717375] mt-2" />
                  <Text className="text-[#000] text-sm flex-1">{benefit}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Job description */}
        <View className="p-4 bg-white border-b border-[#e5e7eb]">
          <Text className="text-base font-bold text-[#000000]">Mô tả công việc</Text>
          <RenderHTML contentWidth={width - 32} source={source} baseStyle={styles.htmlBase} />
        </View>

        {/* Workplace */}
        <View className="p-4 bg-white border-b border-[#e5e7eb] gap-4">
          <Text className="text-base font-bold text-[#212325]">Mô tả nơi làm việc</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {images.length > 0 ? (
              images.map((uri, index) => (
                <Image
                  key={`${uri}-${index}`}
                  source={{ uri }}
                  className="rounded-lg mr-2.5 bg-[#ecedef]"
                  style={styles.workplaceImage}
                />
              ))
            ) : (
              <View className="w-[140px] h-[105px] rounded-lg mr-2.5 items-center justify-center bg-[#f5f7f9] border border-[#e5e7eb]">
                <Icon name="Camera" size={20} color={colors.cement} />
                <Text size="xs" className="text-[#b1b3b5] mt-1.5">Chưa có ảnh</Text>
              </View>
            )}
          </ScrollView>
        </View>

        {/* Service info */}
        <View className="p-4 bg-white border-b border-[#e5e7eb] gap-4">
          <View className="flex-row items-center">
            <Text size="sm" className="text-[#717375] self-stretch mr-1">Tên dịch vụ: </Text>
            <Text size="sm" className="text-[#000000]">{job?.service_display || 'Đang cập nhật'}</Text>
          </View>
          <View className="flex-row items-center">
            <Text size="sm" className="text-[#717375] self-stretch mr-1">Ngày bắt đầu:</Text>
            <Text size="sm" className="text-[#000000]">{job?.service_start_display || 'Đang cập nhật'}</Text>
          </View>
          <View className="flex-row items-center">
            <Text size="sm" className="text-[#717375] self-stretch mr-1">Ngày hết hạn:</Text>
            <Text size="sm" className="text-[#000000]">{job?.service_end_display || 'Đang cập nhật'}</Text>
          </View>
          <View className="flex-row items-center">
            <Text size="sm" className="text-[#717375] self-stretch mr-1">Mã tin:</Text>
            <Text size="sm" className="text-[#000000]">{job?.id ?? 'Đang cập nhật'}</Text>
          </View>
        </View>

        {/* Divider */}
        <View className="h-[0.5px] bg-[#ECEDEF] mb-5" />

        {/* Company card */}
        <View className="bg-white p-3 mb-2">
          <View className='flex-col overflow-hidden' style={styles.companyCardBorder}>
            <ImageBackground
              source={require("@/assets/images/bg-image.png")}
              className="p-4 items-center justify-center"
              style={styles.companyBg}
            >
            </ImageBackground>

            <View className='flex-col gap-4 px-3 pb-3' style={styles.companyBody}>
              <View className='items-center'>
                <Image
                  source={companyLogoSource}
                  className="w-24 h-24 p-2 rounded-lg bg-white shadow-slate-500 shadow-md"
                  resizeMode="contain"
                />
              </View>

              <Text className="text-[16px] font-bold text-[#212325] mb-4 text-center" numberOfLines={2}>
                {companyText}
              </Text>

              <Link href={'/'} className="self-center items-center">
                <Text className="text-[#0030B2] font-[400px] text-sm" onPress={() => toast.info('Tính năng sắp ra mắt. Vui lòng thử lại sau.')}>
                  Xem công ty {'>'}
                </Text>
              </Link>

              <View className="gap-2">
                <View className="flex-row">
                  <Text className="text-sm text-[#717375] w-24">Quy mô:</Text>
                  <Text className="text-sm text-[#212325] flex-1">{orgSizeName ?? formatOrgSize(org?.org_size)}</Text>
                </View>

                <View className="flex-row">
                  <Text className="text-sm text-[#717375] w-24">Lĩnh vực:</Text>
                  <Text className="text-sm text-[#212325] flex-1">{industryText ?? 'Đang cập nhật'}</Text>
                </View>

                <View className="flex-row">
                  <Text className="text-sm text-[#717375] w-24">Địa điểm:</Text>
                  <Text className="text-sm text-[#212325] flex-1">{addressText}</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Report box */}
        <View className="px-3 bg-white">
          <View className="flex-row items-start gap-2.5 p-3 rounded-lg bg-[#FEF8E9]">
            <View className="mt-0.5">
              <WarningIcon width={20} height={20} color="#FFB700" />
            </View>
            <Text size="sm" className="text-[#000] flex-1">
              Báo cáo mã tin {job?.id ?? '____'}: Nếu phát hiện thông tin không chính xác hoặc có dấu hiệu lừa đảo hãy
              <Link href="/" className='text-[#003A9B] font-bold'> phản ánh với chúng tôi</Link>.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Fixed action bar */}
      <View className="bg-white border-t border-[#e5e7eb] px-4 py-3" style={{ paddingBottom: 12 + insets.bottom }}>
        <ActionBar phone={job?.phone_enc} classifiedId={job?.id} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 15,
  },
  workplaceImage: {
    width: 140,
    height: 105,
  },
  companyCardBorder: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
  },
  companyBg: {
    height: 100,
  },
  companyBody: {
    marginTop: -40,
  },
  htmlBase: {
    fontSize: 14,
    color: '#212325',
    lineHeight: 20,
  },
  heroShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
});

function ActionBar({ phone, classifiedId }: { phone?: string; classifiedId?: number }) {
  const [isLoading, setIsLoading] = useState(false);

  const handleCall = useCallback(async () => {
    if (!phone || !classifiedId) return;
    try {
      setIsLoading(true);
      const decryptedPhone = await getEncryptedPhone(classifiedId, phone);
      if (decryptedPhone) {
        await Linking.openURL(`tel:${decryptedPhone}`);
      }
    } catch (e) {
      toast.error('Không thể lấy số điện thoại. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  }, [phone, classifiedId]);

  return (
    <View className="flex-row items-center gap-2">
      <Pressable
        className="bg-[#0037CD] rounded-lg py-3 px-4 w-[88%] self-stretch items-center"
        onPress={() => toast.info('Tính năng sắp ra mắt. Vui lòng thử lại sau.')}
      >
        <Text className="text-white font-semibold text-sm">Ứng tuyển</Text>
      </Pressable>
      <Pressable
        className="flex-1 flex-row items-center justify-center gap-2 border border-[#0037CD] rounded-lg py-3 px-4"
        onPress={handleCall}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator size={16} color="#0037CD" />
        ) : (
          <Icon name="Phone" size={16} color="#0037CD" />
        )}
      </Pressable>
    </View>
  );
}