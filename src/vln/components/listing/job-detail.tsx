import React, { useCallback, useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, useWindowDimensions } from 'react-native';
import RenderHTML from 'react-native-render-html';

import { Text, View } from '@/components/ui/themed';
import { useGetJob } from '@/hooks/services/use-job-service';
import { Icon, IconButton } from '@/components/ui/icon';
import colors from '@/constants/colors';
import { useRouter } from 'expo-router';

export default function JobDetail({ jobId }: { jobId: string }) {
  const { width } = useWindowDimensions();
  const { data: job, isLoading } = useGetJob(jobId);
  const router = useRouter();
  const [isSticky, setIsSticky] = useState(false);
  const source = useMemo(() => ({ html: job?.body || '' }), [job?.body]);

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

  const htmlBaseStyle = {
    fontSize: 14,
    color: colors.darker,
    lineHeight: 20,
  };

  return (
    <View className="flex-1 bg-white">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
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

            <Text size="sm" className="text-[#717375]" numberOfLines={2}>
              {descriptionText}
            </Text>

            <Text className="text-[#dc3545] text-base font-bold">{priceText}</Text>

            <View className="flex-row items-center gap-3">
              <View className="flex-row items-center gap-1">
                <Icon name="Clock" size={14} color={colors.darker} />
                <Text size="xs" className="text-[#717375]">{updatedText}</Text>
              </View>
              <View className="flex-row items-center gap-1">
                <Icon name="MapPin" size={14} color={colors.darker} />
                <Text size="xs" className="text-[#717375]">Quan Go Vap, TP Ho Chi Minh</Text>
              </View>
            </View>
          </View>

          {!isSticky && <ActionBar />}
        </View>

        {/* Divider */}
        <View className="h-2 bg-[#f5f7f9]" />

        {/* Basic info */}
        <View className="px-4 py-4 bg-white border-b border-[#e5e7eb]">
          <Text className="text-base font-bold text-[#212325] mb-3">Thông tin cơ bản</Text>

          <View className="flex-row items-center gap-2 py-2">
            <Icon name="NotepadText" size={16} color={colors.darker} />
            <Text size="sm" className="text-[#717375]">Ngành nghề:</Text>
            <Text size="sm" className="text-[#212325]">NV kinh doanh</Text>
          </View>
          <View className="flex-row items-center gap-2 py-2">
            <Icon name="Award" size={16} color={colors.darker} />
            <Text size="sm" className="text-[#717375]">Học vấn:</Text>
            <Text size="sm" className="text-[#212325]">Đại học</Text>
          </View>
          <View className="flex-row items-center gap-2 py-2">
            <Icon name="Calendar" size={16} color={colors.darker} />
            <Text size="sm" className="text-[#717375]">Loại công việc:</Text>
            <Text size="sm" className="text-[#212325]">Toàn thời gian</Text>
          </View>
          <View className="flex-row items-center gap-2 py-2">
            <Icon name="User" size={16} color={colors.darker} />
            <Text size="sm" className="text-[#717375]">Độ tuổi:</Text>
            <Text size="sm" className="text-[#212325]">22-35 tuổi</Text>
          </View>
          <View className="flex-row items-center gap-2 py-2">
            <Icon name="User" size={16} color={colors.darker} />
            <Text size="sm" className="text-[#717375]">Giới tính:</Text>
            <Text size="sm" className="text-[#212325]">Không yêu cầu</Text>
          </View>
          <View className="flex-row items-center gap-2 py-2">
            <Icon name="TrendingUp" size={16} color={colors.darker} />
            <Text size="sm" className="text-[#717375]">Kinh nghiệm:</Text>
            <Text size="sm" className="text-[#212325]">{"<"} 1 năm</Text>
          </View>
          <View className="flex-row items-center gap-2 py-2">
            <Icon name="User" size={16} color={colors.darker} />
            <Text size="sm" className="text-[#717375]">Số lượng:</Text>
            <Text size="sm" className="text-[#212325]">4 người</Text>
          </View>
        </View>

        {/* Benefits */}
        <View className="px-4 py-4 bg-[#fff7f0] border-b border-[#e5e7eb]">
          <View className="flex-row items-center gap-2 mb-3">
            <Icon name="Star" size={18} color="#f59e0b" />
            <Text className="text-sm font-bold text-[#212325]">Đãi ngộ hấp dẫn</Text>
          </View>
          <View className="flex-row items-start gap-2 py-1">
            <View className="w-1 h-1 rounded-full bg-[#717375] mt-2" />
            <Text size="sm" className="text-[#717375] flex-1">Lương và thưởng theo năng lực</Text>
          </View>
          <View className="flex-row items-start gap-2 py-1">
            <View className="w-1 h-1 rounded-full bg-[#717375] mt-2" />
            <Text size="sm" className="text-[#717375] flex-1">Môi trường làm việc trẻ trung và vui vẻ</Text>
          </View>
          <View className="flex-row items-start gap-2 py-1">
            <View className="w-1 h-1 rounded-full bg-[#717375] mt-2" />
            <Text size="sm" className="text-[#717375] flex-1">Cơ hội học tập và làm việc ở nước ngoài</Text>
          </View>
        </View>

        {/* Job description */}
        <View className="px-4 py-4 bg-white border-b border-[#e5e7eb]">
          <Text className="text-base font-bold text-[#212325] mb-3">Mô tả công việc</Text>
          <RenderHTML contentWidth={width - 32} source={source} baseStyle={htmlBaseStyle} />
        </View>

        {/* Workplace */}
        <View className="px-4 py-4 bg-white border-b border-[#e5e7eb]">
          <Text className="text-base font-bold text-[#212325] mb-3">Mô tả nơi làm việc</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {images.length > 0 ? (
              images.map((uri, index) => (
                <Image
                  key={`${uri}-${index}`}
                  source={{ uri }}
                  className="rounded-lg mr-2.5 bg-[#ecedef]"
                  style={{ width: 140, height: 105 }}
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
        <View className="px-4 py-4 bg-white border-b border-[#e5e7eb]">
          <Text className="text-base font-bold text-[#212325] mb-3">Tên dịch vụ: <Text className="font-normal">Nổi bật</Text></Text>

          <View className="flex-row items-center py-2">
            <Text size="sm" className="text-[#717375] w-28">Ngày bắt đầu:</Text>
            <Text size="sm" className="text-[#212325]">10/5/2025</Text>
          </View>
          <View className="flex-row items-center py-2">
            <Text size="sm" className="text-[#717375] w-28">Ngày hết hạn:</Text>
            <Text size="sm" className="text-[#212325]">17/5/2025</Text>
          </View>
          <View className="flex-row items-center py-2">
            <Text size="sm" className="text-[#717375] w-28">Mã tin:</Text>
            <Text size="sm" className="text-[#212325]">{job?.id ?? 'Đang cập nhật'}</Text>
          </View>
        </View>

        {/* Company card */}
        <View className="px-4 py-4 bg-white border-b border-[#e5e7eb]">
          {/* Company logo - full width, 20% height */}
          <View className="w-full rounded-lg overflow-hidden mb-3" style={{ height: 140 }}>
            <Image
              source={{ uri: 'https://via.placeholder.com/400x140' }}
              className="w-full h-full bg-[#f5f7f9]"
              resizeMode="cover"
            />
          </View>

          <Text className="text-sm font-bold text-[#212325] mb-3 text-center">
            VĂN PHÒNG ĐẠI DIỆN CÔNG TY CỔ PHẦN ĐẦU TƯ VÀ XÂY DỰNG BẤT ĐỘNG SẢN BIG GROUP
          </Text>

          <View className="flex-row py-1.5">
            <Text size="sm" className="text-[#717375] w-20">Quy mô:</Text>
            <Text size="sm" className="text-[#212325] flex-1">100-499 người</Text>
          </View>
          <View className="flex-row py-1.5">
            <Text size="sm" className="text-[#717375] w-20">Lĩnh vực:</Text>
            <Text size="sm" className="text-[#212325] flex-1">Bán hàng, Kinh doanh</Text>
          </View>
          <View className="flex-row py-1.5">
            <Text size="sm" className="text-[#717375] w-20">Địa chỉ:</Text>
            <Text size="sm" className="text-[#212325] flex-1">
              1058 Nguyen Van Linh, Khu Pho 1, Phuong Tan Phong, Quan 7
            </Text>
          </View>
        </View>

        {/* Report box */}
        <View className="px-4 py-4 bg-white">
          <View className="flex-row items-start gap-2.5 p-3 rounded-xl bg-[#fff7e6] border border-[#ffe4b5]">
            <View className="mt-0.5">
              <Icon name="AlertCircle" size={18} color="#f59e0b" />
            </View>
            <Text size="sm" className="text-[#717375] flex-1">
              Bao cao ma tin {job?.id ?? '____'}: Neu phat hien thong tin khong chinh xac hoac co dau hieu lua dao hay phan hoi voi chung toi.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Sticky action bar */}
      {isSticky && (
        <View className="absolute left-0 right-0 bottom-0 bg-white border-t border-[#e5e7eb] px-4 py-3">
          <ActionBar />
        </View>
      )}
    </View>
  );
}

function ActionBar() {
  return (
    <View className="flex-row items-center gap-2">
      <Pressable className="bg-[#0066ff] rounded-lg py-2 px-4 w-32 self-stretch items-center">
        <Text className="text-white font-semibold text-sm">Ứng tuyển</Text>
      </Pressable>
      <Pressable className="flex-1 flex-row items-center justify-center gap-2 border border-[#0066ff] rounded-lg py-2 px-4">
        <Icon name="Phone" size={16} color="#0066ff" />
        <Text className="text-[#0066ff] font-semibold text-sm">033 774 6861</Text>
      </Pressable>
    </View>
  );
}