import React, { useCallback, useMemo, useState } from 'react';
import { Image, ImageBackground, Linking, Pressable, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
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

export default function JobDetail({ jobId }: { jobId: string }) {
  const { width } = useWindowDimensions();
  const { data: job, isLoading } = useGetJob(jobId);
  const router = useRouter();
  const [isSticky, setIsSticky] = useState(false);
  const insets = useSafeAreaInsets();
  const source = useMemo(() => ({ html: job?.body || '' }), [job?.body]);

  console.log('JobDetail render', { jobId, job });

  const priceText = job?.price
    ? `${job.price.toLocaleString('vi-VN')} VND / thang`
    : 'Thuong luong';

  const updatedText = job?.updated_at
    ? new Date(job.updated_at).toLocaleDateString('vi-VN')
    : 'Dang cap nhat';

  const descriptionText = job?.description || 'Thong tin dang cap nhat';

  const images = useMemo(() => {
    if (!job?.images) return [];
    return job.images
      .map((image: any) => {
        if (typeof image === 'string') return image;
        if (image && typeof image.url === 'string') return image.url;
        if (image && typeof image.uri === 'string') return image.uri;
        return null;
      })
      .filter((uri: string | null) => !!uri) as string[];
  }, [job?.images]);

  const handleScroll = useCallback((event: any) => {
    const y = event.nativeEvent.contentOffset?.y ?? 0;
    setIsSticky((prev) => {
      const next = y > 200;
      return prev === next ? prev : next;
    });
  }, []);

  if (isLoading) return <View><Text>Loading...</Text></View>;

  return (
    <View className="flex-1 bg-white">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        className="flex-1"
        scrollEventThrottle={16}
        onScroll={handleScroll}
        nestedScrollEnabled
      >
        {/* Hero summary */}
        <View className="flex-col bg-white p-4 gap-4 self-stretch items-start">
          <View className='flex-col flex-1 gap-2 items-start self-stretch'>
            <View className="flex-row items-start justify-between gap-2">
              <Text className="flex-1 text-base font-bold text-[#212325]" numberOfLines={3}>
                {job?.title}
              </Text>
              <View className="flex-row p-1 bg-[#ECEDEF] rounded-full items-center">
                <IconButton name="X" size={16} color={'#808089'} onPress={() => router.back()} />
              </View>
            </View>

            <Text size="sm" className="text-[#64646D]" numberOfLines={2}>
              {descriptionText}
            </Text>

            <Text className="text-[#dc3545] text-base font-bold">{priceText}</Text>

            <View className="flex-row items-center gap-3">
              <View className="flex-row items-center gap-1">
                <Icon name="Clock" size={14} color={colors.default} />
                <Text size="xs" className="text-[#595959] text-[12px]">{updatedText}</Text>
              </View>
              <View className="flex-row items-center gap-1">
                <Icon name="MapPin" size={14} color={colors.default} />
                <Text size="xs" className="text-[#595959] text-[12px]">Quan Go Vap, TP Ho Chi Minh</Text>
              </View>
            </View>
          </View>

          {!isSticky && <ActionBar />}
        </View>

        {/* Divider */}
        <View className="h-2 bg-[#f5f7f9]" />

        {/* Basic info */}
        <View className="px-4 py-4 bg-white border-b border-[#e5e7eb]">
          <Text className="text-base font-bold text-[#000000] mb-3">Thông tin cơ bản</Text>

          <View className='flex-col gap-3'>
            <View className="flex-row items-center gap-2 py-2">
              <Icon name="BriefcaseBusiness" size={15} color={colors.darkest} />
              <Text className="text-black text-sm font-normal">Ngành nghề:</Text>
              <Text className="text-[#212325] text-sm font-normal">NV kinh doanh</Text>
            </View>
            <View className="flex-row items-center gap-2 py-2">
              <Icon name="GraduationCap" size={15} color={colors.darkest} />
              <Text className="text-black text-sm font-normal">Học vấn:</Text>
              <Text className="text-[#212325] text-sm font-normal">Đại học</Text>
            </View>
            <View className="flex-row items-center gap-2 py-2">
              <Icon name="Layers" size={15} color={colors.darkest} />
              <Text className="text-black text-sm font-normal">Loại công việc:</Text>
              <Text className="text-[#212325] text-sm font-normal">Toàn thời gian</Text>
            </View>
            <View className="flex-row items-center gap-2 py-2">
              <Icon name="CalendarDays" size={15} color={colors.darkest} />
              <Text className="text-black text-sm font-normal">Độ tuổi:</Text>
              <Text className="text-[#212325] text-sm font-normal">22-35 tuổi</Text>
            </View>
            <View className="flex-row items-center gap-2 py-2">
              <Icon name="VenusAndMars" size={15} color={colors.darkest} />
              <Text className="text-black text-sm font-normal">Giới tính:</Text>
              <Text className="text-[#212325] text-sm font-normal">Không yêu cầu</Text>
            </View>
            <View className="flex-row items-center gap-2 py-2">
              <Icon name="Star" size={15} color={colors.darkest} />
              <Text className="text-black text-sm font-normal">Kinh nghiệm:</Text>
              <Text className="text-[#212325] text-sm font-normal">{"<"} 1 năm</Text>
            </View>
            <View className="flex-row items-center gap-2 py-2">
              <Icon name="UsersRound" size={15} color={colors.darkest} />
              <Text className="text-black text-sm font-normal">Số lượng:</Text>
              <Text className="text-[#212325] text-sm font-normal">4 người</Text>
            </View>
          </View>
        </View>

        {/* Divider */}
        <View className="h-[0.2px] bg-[#ECEDEF] mb-6" />

        {/* Benefits */}
        <View className="p-4 bg-[#F8F4FF] gap-2">
          <View className="flex-row items-center gap-2">
            <HuyChuongIcon width={24} height={24} />
            <Text className="text-sm font-bold text-[#212325]">Đãi ngộ hấp dẫn</Text>
          </View>
          <View className='flex-col'>
            <View className="flex-row items-start gap-2 py-1">
              <View className="w-1 h-1 rounded-full bg-[#717375] mt-2" />
              <Text className="text-[#000] text-sm flex-1">Lương và thưởng theo năng lực</Text>
            </View>
            <View className="flex-row items-start gap-2 py-1">
              <View className="w-1 h-1 rounded-full bg-[#717375] mt-2" />
              <Text className="text-[#000] text-sm flex-1">Môi trường làm việc trẻ trung và vui vẻ</Text>
            </View>
            <View className="flex-row items-start gap-2 py-1">
              <View className="w-1 h-1 rounded-full bg-[#717375] mt-2" />
              <Text className="text-[#000] text-sm flex-1">Cơ hội học tập và làm việc ở nước ngoài</Text>
            </View>
          </View>
        </View>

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
            <Text size="sm" className="text-[#000000]">Nổi bật</Text>
          </View>
          <View className="flex-row items-center">
            <Text size="sm" className="text-[#717375] self-stretch mr-1">Ngày bắt đầu:</Text>
            <Text size="sm" className="text-[#000000]">10/5/2025</Text>
          </View>
          <View className="flex-row items-center">
            <Text size="sm" className="text-[#717375] self-stretch mr-1">Ngày hết hạn:</Text>
            <Text size="sm" className="text-[#000000]">17/5/2025</Text>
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
                  source={require("@/assets/images/winmart.png")}
                  className="w-24 h-24 p-2 rounded-lg bg-white shadow-slate-500 shadow-md"
                  resizeMode="contain"
                />
              </View>

              <Text className="text-[16px] font-bold text-[#212325] mb-4 text-center" numberOfLines={2}>
                VĂN PHÒNG ĐẠI DIỆN CÔNG TY CỔ PHẦN ĐẦU TƯ VÀ XÂY DỰNG BẤT ĐỘNG SẢN BIG
                GROUP
              </Text>

              <View className="gap-2">
                <View className="flex-row">
                  <Text className="text-sm text-[#717375] w-24">Quy mô:</Text>
                  <Text className="text-sm text-[#212325] flex-1">100-499 người</Text>
                </View>

                <View className="flex-row">
                  <Text className="text-sm text-[#717375] w-24">Lĩnh vực:</Text>
                  <Text className="text-sm text-[#212325] flex-1">
                    Bán hàng, Kinh doanh Bán hàng, Kinh doanh Bán hàng, Kinh doanh
                  </Text>
                </View>

                <View className="flex-row">
                  <Text className="text-sm text-[#717375] w-24">Địa điểm:</Text>
                  <Text className="text-sm text-[#212325] flex-1">
                    1058 Nguyễn Văn Linh, Khu Phố 1, Phường Tân Phong, Quận 7, Thành...
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Report box */}
        <View className="px-3 py-2 bg-white">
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

      {/* Sticky action bar */}
      {isSticky && (
        <View className="absolute left-0 right-0 bottom-0 bg-white border-t border-[#e5e7eb] px-4 py-3" style={{ paddingBottom: 12 + insets.bottom }}>
          <ActionBar />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 110,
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
});

function ActionBar() {
  return (
    <View className="flex-row items-center gap-2">
      <Pressable
        className="bg-[#0037CD] rounded-lg py-2 px-4 w-32 self-stretch items-center"
        onPress={() => toast.info('Tính năng sắp ra mắt. Vui lòng thử lại sau.')}
      >
        <Text className="text-white font-semibold text-sm">Ứng tuyển</Text>
      </Pressable>
      <Pressable
        className="flex-1 flex-row items-center justify-center gap-2 border border-[#0037CD] rounded-lg py-2 px-4"
        onPress={() => Linking.openURL('tel:0337746861')}
      >
        <Icon name="Phone" size={16} color="#0037CD" />
        <Text className="text-[#084AB9] font-semibold text-sm">033 774 6861</Text>
      </Pressable>
    </View>
  );
}