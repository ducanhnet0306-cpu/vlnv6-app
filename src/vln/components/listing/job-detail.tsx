import React, { useCallback, useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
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
      const next = y > 140;
      return prev === next ? prev : next;
    });
  }, []);

  if (isLoading) return <View><Text>Loading...</Text></View>;

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}
        scrollEventThrottle={16}
        onScroll={handleScroll}
        nestedScrollEnabled
      >
        <View style={styles.topBar}>
          <IconButton
            name="ChevronLeft"
            size={28}
            color={colors.darkest}
            onPress={() => router.back()}
          />
          <IconButton name="X" size={22} color={colors.darkest} onPress={() => router.back()} />
        </View>

        <View style={styles.heroCard}>
          <Text size="lg" style={styles.title}>
            {job?.title}
          </Text>
          <Text size="sm" style={styles.subtitle}>
            {descriptionText}
          </Text>

          <View style={styles.priceRow}>
            <Text style={styles.priceText}>{priceText}</Text>
          </View>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Icon name="Clock" size={16} color={colors.darker} />
              <Text size="sm" style={styles.metaText}>{updatedText}</Text>
            </View>
            <View style={styles.metaItem}>
              <Icon name="MapPin" size={16} color={colors.darker} />
              <Text size="sm" style={styles.metaText}>TP Ho Chi Minh</Text>
            </View>
          </View>

          <View style={styles.inlineActionBar}>
            <ActionBar />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thong tin co ban</Text>
          <View style={styles.infoRow}>
            <Icon name="NotepadText" size={18} color={colors.darker} />
            <Text size="sm" style={styles.infoLabel}>Nganh nghe:</Text>
            <Text size="sm" style={styles.infoValue}>Ban hang / Kinh doanh</Text>
          </View>
          <View style={styles.infoRow}>
            <Icon name="Award" size={18} color={colors.darker} />
            <Text size="sm" style={styles.infoLabel}>Hoc van:</Text>
            <Text size="sm" style={styles.infoValue}>Dai hoc</Text>
          </View>
          <View style={styles.infoRow}>
            <Icon name="Calendar" size={18} color={colors.darker} />
            <Text size="sm" style={styles.infoLabel}>Loai cong viec:</Text>
            <Text size="sm" style={styles.infoValue}>Toan thoi gian</Text>
          </View>
          <View style={styles.infoRow}>
            <Icon name="User" size={18} color={colors.darker} />
            <Text size="sm" style={styles.infoLabel}>Kinh nghiem:</Text>
            <Text size="sm" style={styles.infoValue}>Duoi 1 nam</Text>
          </View>
        </View>

        <View style={styles.sectionHighlight}>
          <View style={styles.highlightHeader}>
            <Icon name="Award" size={18} color={colors.warning} />
            <Text style={styles.highlightTitle}>Dai ngo hap dan</Text>
          </View>
          <View style={styles.bulletItem}>
            <View style={styles.bulletDot} />
            <Text size="sm" style={styles.bulletText}>Luong va thuong theo nang luc</Text>
          </View>
          <View style={styles.bulletItem}>
            <View style={styles.bulletDot} />
            <Text size="sm" style={styles.bulletText}>Moi truong lam viec tre trung va vui ve</Text>
          </View>
          <View style={styles.bulletItem}>
            <View style={styles.bulletDot} />
            <Text size="sm" style={styles.bulletText}>Co hoi hoc tap va lam viec o nuoc ngoai</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mo ta cong viec</Text>
          <RenderHTML
            contentWidth={width}
            source={source}
            baseStyle={styles.body}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Noi lam viec</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {images.length > 0 ? (
              images.map((uri, index) => (
                <Image
                  key={`${uri}-${index}`}
                  source={{ uri }}
                  style={styles.galleryImage}
                />
              ))
            ) : (
              <View style={styles.galleryPlaceholder}>
                <Icon name="Camera" size={20} color={colors.cement} />
                <Text size="xs" style={styles.placeholderText}>Chua co anh</Text>
              </View>
            )}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thong tin nha tuyen dung</Text>
          <Text size="sm" style={styles.companyText}>
            {descriptionText}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thong tin dich vu dang tin</Text>
          <View style={styles.infoRow}>
            <Text size="sm" style={styles.infoLabel}>Ten dich vu:</Text>
            <Text size="sm" style={styles.infoValue}>Noi bat</Text>
          </View>
          <View style={styles.infoRow}>
            <Text size="sm" style={styles.infoLabel}>Ngay bat dau:</Text>
            <Text size="sm" style={styles.infoValue}>10/5/2025</Text>
          </View>
          <View style={styles.infoRow}>
            <Text size="sm" style={styles.infoLabel}>Ngay het han:</Text>
            <Text size="sm" style={styles.infoValue}>17/5/2025</Text>
          </View>
          <View style={styles.infoRow}>
            <Text size="sm" style={styles.infoLabel}>Ma tin:</Text>
            <Text size="sm" style={styles.infoValue}>{job?.id ?? 'Dang cap nhat'}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.companyCard}>
            <View style={styles.companyAvatar}>
              <Icon name="User" size={24} color={colors.cement} />
            </View>
            <View style={styles.companyInfo}>
              <Text style={styles.companyName}>VAN PHONG DAI DIEN CONG TY CO PHAN DAU TU VA XAY DUNG BAT DONG SAN BIG GROUP</Text>
              <View style={styles.companyMeta}>
                <Text size="sm" style={styles.companyMetaLabel}>Quy mo:</Text>
                <Text size="sm" style={styles.companyMetaValue}>100-499 nguoi</Text>
              </View>
              <View style={styles.companyMeta}>
                <Text size="sm" style={styles.companyMetaLabel}>Linh vuc:</Text>
                <Text size="sm" style={styles.companyMetaValue}>Ban hang, Kinh doanh</Text>
              </View>
              <View style={styles.companyMeta}>
                <Text size="sm" style={styles.companyMetaLabel}>Dia chi:</Text>
                <Text size="sm" style={styles.companyMetaValue}>1058 Nguyen Van Linh, Khu Pho 1, Phuong Tan Phong, Quan 7</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.reportBox}>
            <Icon name="AlertCircle" size={18} color={colors.warning} />
            <Text size="sm" style={styles.reportText}>
              Bao cao ma tin {job?.id ?? '____'}: Neu phat hien thong tin khong chinh xac hoac co dau hieu lua dao hay phan hoi voi chung toi.
            </Text>
          </View>
        </View>
      </ScrollView>

      {isSticky && (
        <View style={styles.stickyActionBar}>
          <ActionBar />
        </View>
      )}
    </View>
  );
}

function ActionBar() {
  return (
    <View style={styles.actionBarBase}>
      <Pressable style={styles.primaryButton}>
        <Text style={styles.primaryButtonText}>Ung tuyen</Text>
      </Pressable>
      <Pressable style={styles.outlineButton}>
        <Icon name="Phone" size={18} color={colors.primary} />
        <Text style={styles.outlineButtonText}>033 774 6861</Text>
      </Pressable>
      <Pressable style={styles.iconButton}>
        <Icon name="MoreHorizontal" size={20} color={colors.darkest} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 6,
    paddingHorizontal: 16,
    paddingBottom: 110,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  heroCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.lighter,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.darkest,
  },
  subtitle: {
    color: colors.darker,
    marginTop: 6,
  },
  priceRow: {
    marginTop: 10,
  },
  priceText: {
    color: colors.danger,
    fontSize: 16,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    color: colors.darker,
  },
  inlineActionBar: {
    marginTop: 12,
  },
  section: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.darkest,
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  infoLabel: {
    color: colors.darker,
  },
  infoValue: {
    color: colors.darkest,
    fontWeight: '600',
  },
  sectionHighlight: {
    marginTop: 16,
    backgroundColor: '#fff7e6',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#ffe4b5',
  },
  highlightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  highlightTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.darkest,
  },
  bulletItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingVertical: 4,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 6,
    backgroundColor: colors.darker,
  },
  bulletText: {
    color: colors.darker,
    flex: 1,
  },
  body: {
    fontSize: 14,
    color: colors.darker,
    lineHeight: 20,
  },
  galleryImage: {
    width: 120,
    height: 90,
    borderRadius: 10,
    marginRight: 10,
    backgroundColor: colors.lighter,
  },
  galleryPlaceholder: {
    width: 120,
    height: 90,
    borderRadius: 10,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.lightest,
    borderWidth: 1,
    borderColor: colors.lighter,
  },
  placeholderText: {
    color: colors.cement,
    marginTop: 6,
  },
  companyText: {
    color: colors.darker,
  },
  companyCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.lightest,
    borderWidth: 1,
    borderColor: colors.lighter,
  },
  companyAvatar: {
    width: 56,
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.lighter,
  },
  companyInfo: {
    flex: 1,
  },
  companyName: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.darkest,
    marginBottom: 8,
  },
  companyMeta: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 4,
  },
  companyMetaLabel: {
    color: colors.darker,
  },
  companyMetaValue: {
    color: colors.darkest,
    fontWeight: '600',
    flex: 1,
  },
  reportBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#fff7e6',
    borderWidth: 1,
    borderColor: '#ffe4b5',
  },
  reportText: {
    color: colors.darker,
    flex: 1,
  },
  stickyActionBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.lighter,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  actionBarBase: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: colors.white,
    fontWeight: '700',
  },
  outlineButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 12,
  },
  outlineButtonText: {
    color: colors.primary,
    fontWeight: '700',
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: colors.lightest,
    borderWidth: 1,
    borderColor: colors.lighter,
  },
});
