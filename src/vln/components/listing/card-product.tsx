import ActionBar from '@/components/ui/action-bar'
import { getServiceCardAddon, getServiceCardDisplay } from '@/constants/service-display'
import { JobItem } from '@/types/job-dto'
import { Image } from 'expo-image'
import React, { useCallback, useMemo, useState } from 'react'
import { Pressable, StyleSheet, Text, TouchableOpacity, View, Image as RNImage } from 'react-native'
import { PinIcon } from '../icons/pin-icon'
import { Badge } from '../ui/badge'
import { toast } from '../ui/toast'
import JobCardMeta from '../ui/job-card-meta';
import { ExpiredServiceOverlay } from '../ui/expired-service-overlay'
import { CheckCircleIcon } from '../icons/check-circle'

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

// Logo mặc định của công ty.
const DEFAULT_LOGO = require('@/assets/images/default-logo-business.png')
const SPRITE_SOURCE = require('@/assets/images/jobs-default.png')
const SPRITE_ICON_DISPLAY = 60
const LOGO_DISPLAY_SIZE = 78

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

    const logoSource = React.useMemo(() => {
        if (jobCard.is_company === false) return DEFAULT_LOGO
        const img = jobCard.company_image
        if (!img) return DEFAULT_LOGO
        if (typeof img === 'string') {
            const url = img.trim()
            return url ? { uri: url } : DEFAULT_LOGO
        }
        if (typeof img === 'number') return img
        return DEFAULT_LOGO
    }, [jobCard.company_image, jobCard.is_company])

    const useSprite = !jobCard.company_image && !!jobCard.icon_pos

    const spriteMetrics = useMemo(() => {
        if (!useSprite) return null
        try {
            const asset = RNImage.resolveAssetSource(SPRITE_SOURCE as any)
            return {
                naturalW: asset.width || 0,
                naturalH: asset.height || 0,
                offsetX: Number(jobCard.icon_pos?.x || 0),
                offsetY: Number(jobCard.icon_pos?.y || 0),
            }
        } catch (e) {
            return null
        }
    }, [jobCard.icon_pos, useSprite])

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
        const v = jobCard?.org?.org_level;
        if (v === undefined || v === null) return undefined;
        const n = Number(v);
        return Number.isFinite(n) ? n : undefined;
    }, [jobCard?.org?.org_level]);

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
                        <View style={styles.avatarInner}>
                            {useSprite && spriteMetrics ? (
                                <View style={[styles.spriteWrapper, { width: SPRITE_ICON_DISPLAY, height: SPRITE_ICON_DISPLAY }]}>
                                    <Image
                                        source={SPRITE_SOURCE as any}
                                        style={{
                                            width: spriteMetrics.naturalW,
                                            height: spriteMetrics.naturalH,
                                            position: 'absolute',
                                            left: -spriteMetrics.offsetX,
                                            top: -spriteMetrics.offsetY,
                                        }}
                                        contentFit="fill"
                                        cachePolicy="memory-disk"
                                    />
                                </View>
                            ) : (
                                <Image source={logoSource} style={styles.imageLogo} contentFit="cover" />
                            )}
                        </View>
                        {jobCard.is_expired && <ExpiredServiceOverlay />}
                    </View>

                    {/* Bên phải: Badge + Tiêu đề. */}
                    <View className="flex-1 gap-2">
                        {/* Hàng badge. */}
                        <View className="flex-row gap-2">
                            {serviceAddons?.isHot && <Badge type="hot" />}
                            {serviceAddons?.isUrgent && <Badge type="urgent" />}
                        </View>

                        {/* Tiêu đề công việc - tối đa 2 dòng. */}
                        <Text
                            numberOfLines={2}
                            className="text-[16px] font-bold text-black flex-1"
                            style={[
                                styles.lineHeightLarge,
                                (serviceDisplay.isPin && !serviceAddons?.isHot && !serviceAddons?.isUrgent) ? styles.titlePinWidth : styles.titleFullWidth,
                                serviceAddons?.isOutstanding ? styles.titleOutstanding : undefined,
                            ]}
                        >
                            {jobCard.title}
                        </Text>
                    </View>
                </View>

                {/* Tên công ty, trạng thái đối tác và cấp độ tổ chức. */}
                {jobCard.company_name && jobCard.is_company !== false && (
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

export default CardProduct

const styles = StyleSheet.create({
    lineHeightLarge: { lineHeight: 24 },
    lineHeightMedium: { lineHeight: 20 },
    lineHeightSmall: { lineHeight: 18 },
    lineHeightTiny: { lineHeight: 21 },
    imageLogo: {
        width: '100%',
        height: '100%',
        borderRadius: 8,
    }
    ,
    spriteWrapper: {
        overflow: 'hidden',
        borderRadius: 8,
    },
    avatarOuter: {
        width: LOGO_DISPLAY_SIZE,
        height: LOGO_DISPLAY_SIZE,
        borderRadius: 8,
        padding: 6,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E8EDF2',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    avatarInner: {
        width: LOGO_DISPLAY_SIZE - 12,
        height: LOGO_DISPLAY_SIZE - 12,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ECEDEF',
    },
    titlePinWidth: {
        width: '92%'
    },
    titleFullWidth: {
        width: '100%'
    },
    titleOutstanding: {
        color: '#BF1D28'
    }
})