import ActionBar from '@/components/ui/action-bar'
import { getServiceCardAddon, getServiceCardDisplay } from '@/constants/service-display'
import { JobItem } from '@/types/job-dto'
import React, { useCallback, useState } from 'react'
import { Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { PinIcon } from '../icons/pin-icon'
import { Badge } from '../ui/badge'
import { toast } from '../ui/toast'
import JobCardMeta from '../ui/job-card-meta';
import { CheckCircleIcon } from '../icons/check-circle'
import LogoCard from '../ui/logo-card'

export interface CardProductProps {
    jobCard: JobItem
    onCardPress?: () => void
    jobTypeNameById?: Map<number, string>,
}

// Danh sách lợi ích
function BenefitItem({ text }: { text: string }) {
    return (
        <View className="flex-row items-center gap-2 w-full">
            <View className="w-[6px] h-[6px] rounded-full bg-status-danger" />
            <Text numberOfLines={1} className="flex-1 text-[12px] text-text-muted" style={styles.lineHeightSmall}>
                {text}
            </Text>
        </View>
    )
}

const SPRITE_ICON_DISPLAY = 55
const LOGO_DISPLAY_SIZE = 77

const styles = StyleSheet.create({
    lineHeightLarge: { lineHeight: 24 },
    lineHeightMedium: { lineHeight: 20 },
    lineHeightSmall: { lineHeight: 18 },
    headerContentPinned: {
        paddingRight: 16,
    },
    avatarOuter: {
        width: LOGO_DISPLAY_SIZE,
        height: LOGO_DISPLAY_SIZE,
        borderRadius: 8,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E8EDF2',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        overflow: 'hidden',
    },
    title: {
        flexShrink: 1,
    },
    titleWithPin: {
        paddingRight: 8,
    },
    titleOutstanding: {
        color: '#BF1D28'
    }
})

// Component chính.
const CardProduct: React.FC<CardProductProps> = ({
    jobCard,
    onCardPress,
    jobTypeNameById,
}) => {
    const [isLiked, setIsLiked] = useState(false);

    const serviceDisplay = getServiceCardDisplay(jobCard.service_ids || [])

    const serviceAddons = getServiceCardAddon(jobCard.service_ids || [])

    const isPin = serviceDisplay?.isPin || serviceAddons?.isPin || false;
    const isCompany = React.useMemo(() => {
        const value = jobCard?.is_company as unknown;
        if (value === undefined || value === null) return true;
        if (typeof value === 'string') {
            const normalized = value.trim().toLowerCase();
            if (!normalized) return true;
            return normalized !== '0' && normalized !== 'false';
        }
        if (typeof value === 'number') return value !== 0;
        return value !== false;
    }, [jobCard?.is_company]);

    const jobCategory = React.useMemo(() => {
        const types = jobCard.job_types || [];
        if (!types || types.length === 0) return '';
        return types
            .map((id) => jobTypeNameById?.get(id) ?? '')
            .filter((name) => !!name)
            .join(', ');
    }, [jobCard.job_types, jobTypeNameById]);

    // Phân tích an toàn cấp độ tổ chức để tránh NaN.
    const orgLevel = React.useMemo(() => {
        const v = jobCard?.org_level;
        if (v === undefined || v === null) return undefined;
        const n = Number(v);
        return Number.isFinite(n) ? n : undefined;
    }, [jobCard?.org_level]);

    const handleLike = useCallback(() => {
        setIsLiked((prev) => !prev);
        toast.info('Tính năng sắp ra mắt. Vui lòng thử lại sau.');
    }, []);

    return (
        <TouchableOpacity
            accessibilityRole="button"
            className="border rounded-lg p-4 gap-4"
            style={[
                { borderColor: serviceDisplay.borderColor, backgroundColor: serviceDisplay.background },
            ]}
            onPress={onCardPress}
            activeOpacity={0.8}
        >
            {/* Icon ghim */}
            {isPin && (
                <Pressable
                    className="absolute top-[-1px] right-[-1px] w-12 h-12 items-center justify-center rounded-tr-[7px] rounded-bl-[13px] p-1 z-10"
                    hitSlop={8}
                    onPress={() => toast.info('Tính năng sắp ra mắt. Vui lòng thử lại sau.')}
                >
                    <View className="w-[32px] h-[32px]">
                        <PinIcon width={32} height={32} color="#C2E1FF" />
                    </View>
                </Pressable>
            )}

            {/* Wrapper nội dung. */}
            <View className="gap-3">
                {/* Header: Logo + Tiêu đề + Badge. */}
                <View className="flex-row gap-2">
                    {/* Logo công ty. */}
                    <View style={styles.avatarOuter}>
                        <LogoCard
                            logoUri={jobCard.company_image}
                            industryId={jobCard.job_types?.[0]}
                            isCompany={isCompany}
                            size={SPRITE_ICON_DISPLAY}
                            isExpired={jobCard.is_expired}
                            showExpiredOverlay={true}
                        />
                    </View>


                    {/* Bên phải: Badge + Tiêu đề. */}
                    <View className="flex-1 gap-2" style={isPin ? styles.headerContentPinned : undefined}>
                        {/* Hàng badge. */}
                        <View className="flex-row gap-2">
                            {serviceAddons?.isHot && <Badge type="hot" />}
                            {serviceAddons?.isUrgent && <Badge type="urgent" />}
                        </View>

                        {/* Tiêu đề công việc - tối đa 2 dòng. */}
                        <Text
                            numberOfLines={2}
                            className="text-[16px] font-bold text-black"
                            style={[
                                styles.lineHeightLarge,
                                styles.title,
                                isPin ? styles.titleWithPin : undefined,
                                serviceAddons?.isOutstanding ? styles.titleOutstanding : undefined,
                            ]}
                        >
                            {jobCard.title}
                        </Text>
                    </View>
                </View>

                {/* Tên công ty, trạng thái đối tác và cấp độ tổ chức. */}
                {jobCard.company_name && isCompany && (
                    <View className="flex-row items-center gap-1 h-5">
                        {jobCard.is_partner && (
                            <>
                                <Text className="text-[13px] font-bold text-status-partner">Đối tác</Text>
                                <View className="h-4 w-[1px] bg-[#dadcdf]" />
                            </>
                        )}

                        <Text numberOfLines={1} className="flex-1 text-[13px] text-text-main" style={styles.lineHeightMedium}>
                            {jobCard.company_name}
                        </Text>

                        {orgLevel === 3 && (
                            <CheckCircleIcon width={16} height={16} color='#017A35' />
                        )}
                    </View>
                )}

                {/* Ngành nghề, địa điểm, mức lương, thời gian đăng và like. */}
                <JobCardMeta
                    salary={jobCard.price_display}
                    jobType={jobCategory}
                    location={jobCard.location}
                    timePosted={jobCard.publish_display}
                    isLiked={isLiked}
                    onLikePress={handleLike}
                    isListing={true}
                    showContact={serviceDisplay.showContact}
                />

                {/* Quyền lợi. */}
                {Array.isArray(jobCard.benefits) && jobCard.benefits.length > 0 && serviceAddons?.hasTreat && (
                    <View className="border-t-[0.5px] border-border-muted pt-2 gap-1">
                        {jobCard.benefits.slice(0, 3).map((benefit, index) => (
                            <BenefitItem key={`benefit-${index}`} text={benefit} />
                        ))}
                    </View>
                )}

                {/* Thanh hành động (Ứng tuyển + Gọi). */}
                {serviceDisplay.showContact && <ActionBar
                    phone={jobCard.phone || jobCard.phone_display}
                    classifiedId={Number(jobCard.id) || undefined}
                    onApply={onCardPress}
                    handleLike={handleLike}
                    isLiked={isLiked}
                />}
            </View>
        </TouchableOpacity>
    )
}

export default React.memo(CardProduct)


