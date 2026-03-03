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
        <View className={`flex-row items-center justify-center px-[10px] h-[20px] rounded-[8px] gap-[2px] ${isHot ? 'bg-[#d90000]' : 'bg-[#017a35]'}`}>
            {isHot ? (<BlingFill width={12} height={12} color="#ffffff" />) : (<LightningFill width={6} height={12} />)}
            <Text className="text-white font-bold text-[12px]" style={{ color: '#ffffff' }}>
                {isHot ? 'Hot' : 'Gấp'}
            </Text>
        </View>
    )
}

// Danh sách lợi ích
function BenefitItem({ text }: { text: string }) {
    return (
        <View className="flex-row items-center gap-[8px] w-full">
            <View className="w-[6px] h-[6px] rounded-full bg-[#bf1d28]" />
            <Text numberOfLines={1} className="flex-1 text-[12px] text-[#64646d]" style={styles.lineHeightSmall}>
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
            className="border rounded-[8px] p-[16px] gap-[16px]"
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
            <View className="gap-[12px]">
                {/* Header: Logo + Title + Badges */}
                <View className="flex-row gap-[8px]">
                    {/* Logo company */}
                    <View className="w-[80px] h-[80px] bg-white border border-[#dadcdf] rounded-[4px] p-[4px] overflow-hidden flex-shrink-0">
                        <Image source={logoSource} style={styles.imageLogo} contentFit="cover" />
                    </View>

                    {/* Right side: Badges + Title */}
                    <View className="flex-1 gap-[8px]">
                        {/* Badges row */}
                        <View className="flex-row gap-[8px]">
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
                    <View className="flex-row items-center gap-[4px] h-[20px]">
                        <Text className="text-[13px] font-bold text-[#ff641e]">Đối tác</Text>
                        <View className="h-[16px] w-[1px] bg-[#dadcdf]" />
                        <Text numberOfLines={1} className="flex-1 text-[13px] text-[#212325]" style={styles.lineHeightMedium}>
                            {jobCard.company_name}
                        </Text>
                    </View>
                )}

                {/* Job Category & Location & Salary & Time Posted */}
                <View className="gap-[8px]">
                    {/* Salary */}
                    <Text className="text-[16px] font-bold text-[#CF1322]" style={styles.lineHeightLarge}>
                        {formattedSalary}
                    </Text>

                    {/* Category */}
                    <View className="flex-row items-center gap-[4px]">
                        <Icon name="BriefcaseBusiness" size={16} color="#64646d" />
                        <Text className="text-[12px] text-[#64646d]" style={styles.lineHeightSmall}>{jobCategory}</Text>
                    </View>

                    {/* Location */}
                    <View className="flex-row items-center gap-[4px]">
                        <Icon name="MapPin" size={16} color="#64646d" />
                        <Text numberOfLines={1} className="flex-1 text-[12px] text-[#64646d]" style={styles.lineHeightSmall}>
                            {jobCard.location}
                        </Text>
                    </View>

                    {/* Time Posted */}
                    <View className="flex-row items-center gap-[4px]">
                        <Icon name="Clock" size={16} color="#64646d" />
                        <Text className="text-[12px] text-[#64646d]" style={styles.lineHeightSmall}>{jobCard.publish_display}</Text>
                    </View>
                </View>

                {/* Benefits */}
                {Array.isArray(jobCard.benefits) && jobCard.benefits.length > 0 && serviceAddons?.hasTreat && (
                    <View className="border-t-[0.5px] border-[#BFBFBF] pt-2 gap-[4px]">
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