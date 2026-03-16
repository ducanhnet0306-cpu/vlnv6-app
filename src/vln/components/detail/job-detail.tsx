import React, { useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Linking,
  useWindowDimensions,
} from 'react-native';
import RenderHTML from 'react-native-render-html';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { toast } from '@/components/ui/toast';
import { Text, View } from '@/components/ui/themed';
import { useGetJob } from '@/hooks/services/use-job-service';
import { Icon, IconName } from '@/components/ui/icon';
import colors from '@/constants/colors';
import { useRouter } from 'expo-router';
import { HuyChuongIcon } from '../icons/huy-chuong';
import { WarningIcon } from '../icons/warning';
import ActionBar from '@/components/ui/action-bar';
import { useGetCommonConfig } from '@/hooks/services/use-common-config-service';
import slugify from '@/lib/utils/slugify';

const GENDER_LABEL: Record<number, string> = {
  1: 'Nam',
  2: 'Nữ',
};

interface InfoRowProps {
  icon: IconName;
  label: string;
  value?: string;
}

const InfoRow = React.memo(function InfoRow({ icon, label, value }: InfoRowProps) {
  return (
    <View className="flex-row items-center gap-2 py-2">
      <Icon name={icon} size={15} color={colors.darkest} />
      <Text className="text-black text-sm font-normal">{label}:</Text>
      <Text className="text-black text-sm font-normal">{value || 'Đang cập nhật'}</Text>
    </View>
  );
});

const LoadingView = () => (
  <View className="flex-1 bg-white items-center justify-center">
    <ActivityIndicator size="large" color="#0037CD" />
    <Text className="text-sm text-text-darker mt-3">Đang tải dữ liệu...</Text>
  </View>
);

interface ErrorViewProps {
  onRetry: () => void;
}
const ErrorView = React.memo(function ErrorView({ onRetry }: ErrorViewProps) {
  return (
    <View className="flex-1 bg-white items-center justify-center gap-3">
      <Icon name="AlertCircle" size={40} color={colors.cement} />
      <Text className="text-sm text-text-darker">Không thể tải dữ liệu. Vui lòng thử lại.</Text>
      <TouchableOpacity onPress={onRetry} className="px-4 py-2 bg-[#0037CD] rounded-lg">
        <Text className="text-white text-sm font-bold">Thử lại</Text>
      </TouchableOpacity>
    </View>
  );
});

const ACTION_BAR_PADDING = 12;

export default function JobDetail({ jobId }: { jobId: string }) {
  const { width } = useWindowDimensions();
  const { data: job, isLoading, isError, refetch } = useGetJob(jobId);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data: commonConfig } = useGetCommonConfig();
  const [isLiked, setIsLiked] = React.useState(false);

  const org = job?.organization;

  const companyLogoSource = useMemo(
    () => (org?.logo ? { uri: org.logo } : require('@/assets/images/default-logo-business.png')),
    [org?.logo]
  );

  // Tính toán quy mô công ty dựa trên org_size của org, mapping với commonConfig đã load
  const orgSizeName = useMemo(() => {
    if (!commonConfig || !org?.org_size) return undefined;
    const list = (commonConfig as any).org_sizes as Array<{ id?: number; name?: string }> | undefined;
    if (!Array.isArray(list)) return undefined;
    return list.find((it) => Number(it?.id) === Number(org.org_size))?.name || undefined;
  }, [commonConfig, org?.org_size]);

  // Tính toán lĩnh vực kinh doanh dựa trên industry_ids của org, mapping với commonConfig đã load
  const industryText = useMemo(() => {
    if (!commonConfig || !Array.isArray(org?.industry_ids) || org.industry_ids.length === 0) return undefined;
    const list = (commonConfig as any).org_industries as Array<{ id?: number; name?: string }> | undefined;
    if (!Array.isArray(list)) return undefined;
    const names = org.industry_ids.map((id) => {
      const found = list.find((it) => Number(it?.id) === Number(id));
      return found?.name;
    })
      .filter(Boolean) as string[];
    return names.length ? names.join(', ') : undefined;
  }, [commonConfig, org?.industry_ids?.join(',')]);

  // Tính toán nghành nghề dựa trên job-type của job, mapping với commonConfig đã load
  const jobTypeText = useMemo(() => {
    if (!commonConfig || !Array.isArray(job?.job_types) || job.job_types.length === 0) return 'Đang cập nhật';
    const list = (commonConfig as any).job_types as Array<{ id?: number; name?: string }> | undefined;
    if (!Array.isArray(list)) return 'Đang cập nhật';
    const names = job.job_types.map((id) => {
      const found = list.find((it) => Number(it?.id) === Number(id));
      return found?.name;
    })
      .filter(Boolean) as string[];
    return names.length ? names.join(', ') : 'Đang cập nhật';
  }, [commonConfig, job?.job_types?.join(',')]);

  const recruitmentQuantityText = useMemo(() => {
    if (!Array.isArray(job?.parameters) || job.parameters.length === 0) return 'Đang cập nhật';

    const normalizedTarget = 'số lượng tuyển dụng';
    const target = job.parameters.find((item) => {
      const normalizedLabel = item?.label?.trim().toLocaleLowerCase('vi-VN');
      return normalizedLabel === normalizedTarget || normalizedLabel?.includes(normalizedTarget);
    });

    const value = target?.value?.trim();
    const label = target?.label?.trim();
    return value || label || 'Đang cập nhật';
  }, [job?.parameters]);

  // Gom tất cả derived display text vào 1 useMemo.
  const displayTexts = useMemo(
    () => ({
      address: org?.address || job?.merge_address || 'Đang cập nhật',
      price: job?.price_display || 'Thương lượng',
      updated: job?.publish_display || 'Đang cập nhật',
      location: job?.location || job?.merge_address || 'Đang cập nhật',
      company: org?.name || job?.job_company_name || job?.contact_name || 'Đang cập nhật',
      gender: GENDER_LABEL[job?.job_gender ?? 0] ?? 'Không yêu cầu',
      age:
        job?.job_min_age && job?.job_max_age
          ? `${job.job_min_age}-${job.job_max_age} tuổi`
          : 'Không yêu cầu',
    }),
    [org, job]
  );

  // Mô tả công việc
  const source = useMemo(() => ({ html: job?.body || '' }), [job?.body]);

  // Lấy danh sách ảnh nơi làm việc từ job.images
  const images = useMemo(() => {
    if (!job?.images) return [];
    return job.images
      .map((image) => image.url || image.thumb_url)
      .filter(Boolean) as string[];
  }, [job?.images]);

  // Xử lý khi người dùng nhấn "Xem công ty" — mở trang web công ty nếu có
  const handleViewCompany = useCallback(async () => {
    const slug = slugify(org?.name ?? job?.job_company_name ?? 'unknown', org?.id ?? 'unknown');
    if (!slug) {
      toast.info('Không tìm thấy đường dẫn công ty.');
      return;
    }

    const url = 'https://vieclam.net/doanh-nghiep/' + slug;

    try {
      await Linking.openURL(url);
    } catch (e) {
      toast.info('Không thể mở liên kết.');
    }
  }, [org?.name, job?.job_company_name, org?.id]);

  // Xử lý khi người dùng nhấn nút báo cáo tin đăng
  const handleReport = useCallback(() => {
    toast.info('Tính năng sắp ra mắt. Vui lòng thử lại sau.');
  }, []);

  // Xử lý khi người dùng nhấn nút chia sẻ tin đăng
  const handleShare = useCallback(() => {
    toast.info('Tính năng sắp ra mắt. Vui lòng thử lại sau.');
  }, []);

  // Xử lý khi người dùng nhấn nút thích tin đăng
  const handlePressLike = useCallback(() => {
    setIsLiked((prev) => !prev);
    toast.info('Tính năng sắp ra mắt. Vui lòng thử lại sau.');
  }, []);

  if (isLoading) return <LoadingView />;
  if (isError || !job) return <ErrorView onRetry={refetch} />;

  return (
    <View className="flex-1 bg-white">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        className="flex-1"
        nestedScrollEnabled
      >
        {/* Back button & Like & Share & Flag*/}
        <View className="flex-row items-center justify-between bg-white p-3">
          <TouchableOpacity
            className="w-5 h-5 p-[2] items-center justify-center"
            onPress={() => router.back()}
          >
            <Icon name="ChevronLeft" size={22} color="#000000" strokeWidth={2.5} />
          </TouchableOpacity>
          <View className="w-5 h-5 p-[2] items-center justify-center" />
          <View className="flex-row items-center justify-between p-[2] gap-4">
            <Pressable onPress={handleReport}>
              <Icon name="Flag" size={22} color="#000000" />
            </Pressable>

            <Pressable onPress={handleShare}>
              <Icon name="Share2" size={22} color="#000000" />
            </Pressable>

            <Pressable onPress={handlePressLike}>
              {isLiked ? (
                <Icon name="Heart" size={22} color="#FF0000" fill='#FF0000' />
              ) : (
                <Icon name="Heart" size={22} color="#000000" fill='none' />
              )}
            </Pressable>
          </View>
        </View>

        {/* Divider */}
        <View className="h-3 bg-background-band" />

        {/* Hero summary */}
        <View className="flex-col bg-white gap-4 p-4 self-stretch items-start"
          style={styles.heroShadow}
        >
          <View className="flex-col flex-1 gap-2 items-start self-stretch">
            <Text className="flex-1 text-base font-bold text-text-main" numberOfLines={3}>
              {job.title}
            </Text>

            <Text className="text-text-muted text-base" numberOfLines={1}>
              {displayTexts.company}
            </Text>

            <Text className="text-status-danger text-base font-bold">{displayTexts.price}</Text>

            <View className="flex-row items-center gap-3">
              <View className="flex-row items-center gap-1">
                <Icon name="Clock" size={14} color={colors.default} />
                <Text size="xs" className="text-[#595959] text-xs">
                  {displayTexts.updated}
                </Text>
              </View>
              <View className="flex-row items-center gap-1">
                <Icon name="MapPin" size={14} color={colors.default} />
                <Text size="xs" className="text-[#595959] text-xs" numberOfLines={1}>
                  {displayTexts.location}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Divider */}
        <View className="h-3 bg-background-band" />

        {/* Basic info */}
        <View className="px-4 py-4 bg-white border-b border-[#cfd1d6]">
          <Text className="text-base font-bold text-[#000000] mb-3">Thông tin cơ bản</Text>
          <View className="flex-col gap-3">
            <InfoRow
              icon="BriefcaseBusiness"
              label="Ngành nghề"
              value={jobTypeText}
            />
            <InfoRow
              icon="GraduationCap"
              label="Học vấn"
              value={job?.job_education_name}
            />
            <InfoRow
              icon="Layers"
              label="Loại công việc"
              value={job?.job_contract_type_name}
            />
            <InfoRow
              icon="CalendarDays"
              label="Độ tuổi"
              value={displayTexts.age}
            />
            <InfoRow
              icon="VenusAndMars"
              label="Giới tính"
              value={displayTexts.gender}
            />
            <InfoRow
              icon="UsersRound"
              label="Số lượng tuyển dụng"
              value={recruitmentQuantityText}
            />
            <InfoRow
              icon="Star"
              label="Kinh nghiệm"
              value={job.job_experience_name || 'Không yêu cầu'}
            />
            <InfoRow
              icon="UsersRound"
              label="Mức lương"
              value={job.job_salary_type_name || 'Thương lượng'}
            />
          </View>
        </View>

        {/* Divider */}
        <View className="h-[0.2px] bg-[#ECEDEF] mb-6" />

        {/* Benefits */}
        {job.benefits_display && job.benefits_display.length > 0 && (
          <View className="p-4 bg-[#F8F4FF] gap-2">
            <View className="flex-row items-center gap-2">
              <HuyChuongIcon width={24} height={24} />
              <Text className="text-sm font-bold text-text-main">Đãi ngộ hấp dẫn</Text>
            </View>
            <View className="flex-col">
              {job.benefits_display.map((benefit, index) => (
                <View key={`benefit-${index}-${benefit}`} className="flex-row items-start gap-2 py-1">
                  <View className="w-1 h-1 rounded-full bg-text-darker mt-2" />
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
          <Text className="text-base font-bold text-text-main">Mô tả nơi làm việc</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {images.length > 0 ? (
              images.map((uri, index) => (
                <Image
                  key={`workplace-${uri}-${index}`}
                  source={{ uri }}
                  className="rounded-lg mr-2.5 bg-[#ecedef]"
                  style={styles.workplaceImage}
                />
              ))
            ) : (
              <View className="w-[140px] h-[105px] rounded-lg mr-2.5 items-center justify-center bg-background-band border border-[#e5e7eb]">
                <Icon name="Camera" size={20} color={colors.cement} />
                <Text size="xs" className="text-[#b1b3b5] mt-1.5">
                  Chưa có ảnh
                </Text>
              </View>
            )}
          </ScrollView>
        </View>

        {/* Service info */}
        <View className="p-4 bg-white border-b border-[#e5e7eb] gap-4">
          <View className="flex-row items-center">
            <Text size="sm" className="text-[#717375] self-stretch mr-1">Tên dịch vụ: </Text>
            <Text size="sm" className="text-[#000000]">{job.service_display || 'Đang cập nhật'}</Text>
          </View>
          <View className="flex-row items-center">
            <Text size="sm" className="text-[#717375] self-stretch mr-1">Ngày bắt đầu:</Text>
            <Text size="sm" className="text-[#000000]">{job.service_start_display || 'Đang cập nhật'}</Text>
          </View>
          <View className="flex-row items-center">
            <Text size="sm" className="text-[#717375] self-stretch mr-1">Ngày hết hạn:</Text>
            <Text size="sm" className="text-[#000000]">{job.service_end_display || 'Đang cập nhật'}</Text>
          </View>
          <View className="flex-row items-center">
            <Text size="sm" className="text-[#717375] self-stretch mr-1">Mã tin:</Text>
            <Text size="sm" className="text-[#000000]">{job.id ?? 'Đang cập nhật'}</Text>
          </View>
        </View>

        {/* Divider */}
        <View className="h-[0.5px] bg-[#ECEDEF] mb-5" />

        {/* Company card or Personal card. */}
        {job.is_company ? (
          <View className="bg-white p-3 mb-2">
            <View className="flex-col overflow-hidden" style={styles.companyCardBorder}>
              <ImageBackground
                source={require('@/assets/images/bg-image.png')}
                className="p-4 items-center justify-center"
                style={styles.companyBg}
              />

              <View className="flex-col gap-4 px-3 pb-3" style={styles.companyBody}>
                <View className="items-center">
                  <Image
                    source={companyLogoSource}
                    className="w-24 h-24 p-2 rounded-lg bg-white shadow-slate-500 shadow-md"
                    resizeMode="contain"
                  />
                </View>

                <Text
                  className="text-[16px] font-bold text-[#212325] mb-1 text-center"
                  numberOfLines={2}
                >
                  {displayTexts.company}
                </Text>

                <Pressable onPress={handleViewCompany} className="self-center items-center">
                  <Text className="text-[#0030B2] text-sm">Xem công ty {'>'}</Text>
                </Pressable>

                <View className="gap-3">
                  <View className="flex-row">
                    <Text className="text-sm text-[#717375] w-24">Quy mô:</Text>
                    <Text className="text-sm text-[#212325] flex-1">
                      {orgSizeName || 'Đang cập nhật'}
                    </Text>
                  </View>
                  <View className="flex-row">
                    <Text className="text-sm text-[#717375] w-24">Lĩnh vực:</Text>
                    <Text className="text-sm text-[#212325] flex-1">
                      {industryText || 'Đang cập nhật'}
                    </Text>
                  </View>
                  <View className="flex-row">
                    <Text className="text-sm text-[#717375] w-24">Địa điểm:</Text>
                    <Text className="text-sm text-[#212325] flex-1">{displayTexts.address}</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        ) : (
          <View className="bg-white p-3 mb-2">
            <View className="gap-3">
              <Text className="text-sm font-bold text-text-main">Thông tin người đăng</Text>
              <View className="flex-row items-center gap-3">
                <Image
                  source={require('@/assets/images/default-logo-business.png')}
                  style={styles.personalAvatar}
                  resizeMode="cover"
                />
                <Text className="text-sm font-normal text-[#212325] flex-1" numberOfLines={2}>
                  {job.contact_name || 'Đang cập nhật'}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Divider */}
        <View className="h-[0.5px] bg-[#ECEDEF] mb-5" />

        {/* Report box */}
        <View className="px-3 bg-white">
          <View className="flex-row items-start gap-2.5 p-3 rounded-lg bg-[#FEF8E9]">
            <View className="mt-0.5">
              <WarningIcon width={20} height={20} color="#FFB700" />
            </View>
            <Text size="sm" className="text-[#000] flex-1">
              Báo cáo mã tin {job.id ?? '____'}: Nếu phát hiện thông tin không chính xác hoặc có
              dấu hiệu lừa đảo hãy{' '}
              <Text
                size="sm"
                className="text-[#003A9B] font-bold"
                onPress={handleReport}
              >
                phản ánh với chúng tôi
              </Text>
              .
            </Text>
          </View>
        </View>
      </ScrollView>

      <View className="bg-white border-t border-[#e5e7eb] px-4 py-3"
        style={{ paddingBottom: ACTION_BAR_PADDING + insets.bottom }}
      >
        <ActionBar phone={job.phone_enc} classifiedId={job.id} isDetail={true} />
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
  personalAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f0f1f3',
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
