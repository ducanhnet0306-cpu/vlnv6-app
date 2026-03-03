import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Pressable } from 'react-native'
import { Image } from 'expo-image'
import { Icon } from '../ui/icon'
import { BlingFill } from '../icons/bling-fill'
import { LightningFill } from '../icons/lightning-fill'
import { PinIcon } from '../icons/pin-icon'
import { JobItem } from '@/types/job-dto'
import { getServiceCardAddon, getServiceCardDisplay } from '@/constants/service-display'
import ActionBar from '@/components/ui/action-bar'
import { toast } from '../ui/toast'

export interface CardProductProps {
    jobCard: JobItem
    onCardPress?: () => void
    jobTypeNameById?: Map<number, string>,
}

// Badge Hot and Urgent
function Badge({ type }: { type: 'hot' | 'urgent' }) {
    const isHot = type === 'hot'
    return (
        <View className={`flex-row items-center justify-center px-[10px] h-5 rounded-lg gap-0.5 ${isHot ? 'bg-[#d90000]' : 'bg-[#017a35]'}`}>
            {isHot ? (<BlingFill width={12} height={12} color="#ffffff" />) : (<LightningFill width={6} height={12} />)}
            <Text className="text-white font-bold text-xs" style={{ color: '#ffffff' }}>
                {isHot ? 'Hot' : 'Gấp'}
            </Text>
        </View>
    )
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

// Default logo company
const DEFAULT_LOGO = require('@/assets/images/default-logo-business.png')

// Main component
const CardProduct: React.FC<CardProductProps> = ({
    jobCard,
    onCardPress,
    jobTypeNameById,
}) => {
    // Format salary
    const formattedSalary = React.useMemo(() => {
        if (jobCard.price_display) return jobCard.price_display
        if (jobCard.price != null && jobCard.price > 0)
            return `${jobCard.price.toLocaleString('vi-VN')} đồng`
        return 'Thỏa thuận'
    }, [jobCard.price_display, jobCard.price])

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

    const jobCategory = React.useMemo(() => {
        const types = jobCard.job_types || [];
        if (!types || types.length === 0) return '';
        return types
            .map((id) => jobTypeNameById?.get(id) ?? '')
            .filter((name) => !!name)
            .join(', ');
    }, [jobCard.job_types, jobTypeNameById]);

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
            {/* Pin Icon */}
            {isPin && (
                <Pressable
                    className="absolute top-[-1px] right-[-1px] w-[48px] h-[48px] items-center justify-center rounded-tr-[7px] rounded-bl-[13px] p-[4px] z-10"
                    hitSlop={8}
                    onPress={() => toast.info('Tính năng sắp ra mắt. Vui lòng thử lại sau.')}
                >
                    <View className="w-[32px] h-[32px]">
                        <PinIcon width={32} height={32} color="#C2E1FF" />
                    </View>
                </Pressable>
            )}

            {/* Content wrapper */}
            <View className="gap-3">
                {/* Header: Logo + Title + Badges */}
                <View className="flex-row gap-2">
                    {/* Logo company */}
                    <View className="w-20 h-20 bg-white border border-background-border rounded p-1 overflow-hidden flex-shrink-0">
                        <Image source={logoSource} style={styles.imageLogo} contentFit="cover" />
                    </View>

                    {/* Right side: Badges + Title */}
                    <View className="flex-1 gap-2">
                        {/* Badges row */}
                        <View className="flex-row gap-2">
                            {serviceAddons?.isHot && <Badge type="hot" />}
                            {serviceAddons?.isUrgent && <Badge type="urgent" />}
                        </View>

                        {/* Job Title - 2 lines max */}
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

                {/* Company Name */}
                {jobCard.company_name && jobCard.is_company !== false && (
                    <View className="flex-row items-center gap-1 h-5">
                        <Text className="text-[13px] font-bold text-status-partner">Đối tác</Text>
                        <View className="h-4 w-[1px] bg-[#dadcdf]" />
                        <Text numberOfLines={1} className="flex-1 text-[13px] text-text-main" style={styles.lineHeightMedium}>
                            {jobCard.company_name}
                        </Text>
                    </View>
                )}

                {/* Job Category & Location & Salary & Time Posted */}
                <View className="gap-2">
                    {/* Salary */}
                    <Text className="text-base font-bold text-[#CF1322]" style={styles.lineHeightLarge}>
                        {formattedSalary}
                    </Text>

                    {/* Category */}
                    <View className="flex-row items-center gap-1">
                        <Icon name="BriefcaseBusiness" size={16} color="#64646d" />
                        <Text className="text-xs text-text-muted" style={styles.lineHeightSmall}>{jobCategory}</Text>
                    </View>

                    {/* Location */}
                    <View className="flex-row items-center gap-1">
                        <Icon name="MapPin" size={16} color="#64646d" />
                        <Text numberOfLines={1} className="flex-1 text-xs text-text-muted" style={styles.lineHeightSmall}>
                            {jobCard.location}
                        </Text>
                    </View>

                    {/* Time Posted */}
                    <View className="flex-row items-center gap-1">
                        <Icon name="Clock" size={16} color="#64646d" />
                        <Text className="text-xs text-text-muted" style={styles.lineHeightSmall}>{jobCard.publish_display}</Text>
                    </View>
                </View>

                {/* Benefits */}
                {Array.isArray(jobCard.benefits) && jobCard.benefits.length > 0 && serviceAddons?.hasTreat && (
                    <View className="border-t-[0.5px] border-border-muted pt-2 gap-1">
                        {jobCard.benefits.slice(0, 3).map((benefit, index) => (
                            <BenefitItem key={`benefit-${index}`} text={benefit} />
                        ))}
                    </View>
                )}

                {/* Action Bar (Apply + Call) */}
                {serviceDisplay.showContact && <ActionBar
                    phone={jobCard.phone || jobCard.phone_display}
                    classifiedId={Number(jobCard.id) || undefined}
                    onApply={onCardPress}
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
        borderRadius: 4,
    }
    ,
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