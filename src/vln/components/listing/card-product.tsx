import React from 'react'
import { View, Text, TouchableOpacity, Linking, StyleSheet } from 'react-native'
import { Image } from 'expo-image'
import { useRouter } from 'expo-router'
import { Icon } from '../ui/icon'
import { BlingFill } from '../icons/bling-fill'
import { LightningFill } from '../icons/lightning-fill'
import { PinIcon } from '../icons/pin-icon'
import { JobItem } from '@/types/job-dto'
import { getServiceCardDisplay, SERVICE_DISPLAY } from '@/constants/service-display'
import ActionBar from '@/components/ui/action-bar'

export interface CardProductProps {
    jobCard: JobItem
    onCardPress?: () => void
    onCallPress?: () => void
    jobTypeNameById?: Map<number, string>
}

// Badge Hot and Urgent
function Badge({ type }: { type: 'hot' | 'urgent' }) {
    const isHot = type === 'hot'
    return (
        <View className={`flex-row items-center justify-center px-[10px] h-[20px] rounded-[8px] gap-[2px] ${isHot ? 'bg-[#d90000]' : 'bg-[#017a35]'}`}>
            {isHot ? (<BlingFill width={12} height={12} color="#ffffff" />) : (<LightningFill width={6} height={12} />)}
            <Text className="text-white font-bold text-[12px]">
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

// Main component
const CardProduct: React.FC<CardProductProps> = ({
    jobCard,
    onCardPress,
    onCallPress,
    jobTypeNameById,
}) => {
    const router = useRouter()

    // Handle card press - navigate to job detail
    const handleCardPress = () => {
        if (onCardPress) {
            onCardPress()
        } else {
            const paths = jobCard.url.split('/')
            router.push({
                pathname: '/jobs/[jobtype]/[detail]',
                params: { jobtype: jobCard.job_types?.[0] ?? paths[1], detail: jobCard.id ?? paths[2], id: jobCard.id }
            })
        }
    }

    // Handle call button click
    const handleCallPress = () => {
        const raw = jobCard.phone || jobCard.phone_display || ''
        const dialNumber = raw.replace ? raw.replace(/[^0-9+]/g, '') : String(raw)
        if (onCallPress) {
            onCallPress()
        } else {
            if (dialNumber) {
                Linking.openURL(`tel:${dialNumber}`)
            }
        }
    }

    // Format salary
    const formattedSalary = jobCard.price_display
        ? jobCard.price_display
        : (jobCard.price > 0)
            ? `${jobCard.price} đồng`
            : 'Thỏa thuận'

    const serviceTypes = jobCard.service_ids || []
    const serviceDisplay = getServiceCardDisplay(jobCard.service_ids || [])
    const hasHot = serviceTypes.includes(SERVICE_DISPLAY.HOT)
    const hasUrgent = serviceTypes.includes(SERVICE_DISPLAY.URGENT)

    const logoSource = React.useMemo(() => {
        const defaultLogo = require('@/assets/images/default-logo-business.png')
        if (jobCard.is_company === false) return defaultLogo
        const img = jobCard.company_image
        if (!img) return defaultLogo
        if (typeof img === 'string') {
            const url = img.trim()
            return url ? { uri: url } : defaultLogo
        }
        if (typeof img === 'number') return img
        return defaultLogo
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
            className="border rounded-[8px] p-[16px] gap-[16px]"
            style={{ backgroundColor: serviceDisplay.background, borderColor: serviceDisplay.borderColor }}
            onPress={handleCardPress}
            activeOpacity={0.8}
        >
            {/* Pin Icon */}
            {serviceDisplay.isPin && (
                <TouchableOpacity
                    className="absolute top-[-1px] right-[-1px] w-[48px] h-[48px] items-center justify-center rounded-tr-[7px] rounded-bl-[13px] p-[4px] z-10"
                    activeOpacity={0.8}
                >
                    <View className="w-[32px] h-[32px]">
                        <PinIcon width={32} height={32} color="#C2E1FF" />
                    </View>
                </TouchableOpacity>
            )}

            {/* Content wrapper */}
            <View className="gap-[12px]" style={{ paddingRight: serviceDisplay.isPin ? 15 : 0 }}>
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
                            {hasHot && <Badge type="hot" />}
                            {hasUrgent && <Badge type="urgent" />}
                        </View>

                        {/* Job Title - 2 lines max */}
                        <Text numberOfLines={2} className="text-[16px] font-bold text-black flex-1" style={styles.lineHeightLarge}>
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
                {Array.isArray(jobCard.benefits) && jobCard.benefits.length > 0 && (
                    <View className="border-t-[0.5px] border-[#BFBFBF] pt-2 gap-[4px]">
                        {jobCard.benefits.slice(0, 3).map((benefit, index) => (
                            <BenefitItem key={`benefit-${index}`} text={benefit} />
                        ))}
                    </View>
                )}

                {/* Action Bar (Apply + Call) */}
                <ActionBar
                    phone={jobCard.phone || jobCard.phone_display}
                    classifiedId={Number(jobCard.id) || undefined}
                    onApply={handleCardPress}
                />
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
})