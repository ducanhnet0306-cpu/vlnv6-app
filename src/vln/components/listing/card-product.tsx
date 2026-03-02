import React from 'react'
import { View, Text, TouchableOpacity, Linking, StyleSheet } from 'react-native'
import { Image } from 'expo-image'
import { useRouter } from 'expo-router'
import { Icon } from '../ui/icon'
import { BlingFill } from '../icons/bling-fill'
import { LightningFill } from '../icons/lightning-fill'
import { NganhNgheIcon } from '../icons/nganh-nghe'
import { PinIcon } from '../icons/pin-icon'
import { CardProductType } from '@/types/job-dto'
import { getServiceCardDisplay, SERVICE_DISPLAY } from '@/constants/service-display'

export interface CardProductProps {
    jobCard: CardProductType
    onCardPress?: () => void
    onCallPress?: () => void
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

// Main component
const CardProduct: React.FC<CardProductProps> = ({
    jobCard,
    onCardPress,
    onCallPress,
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
                params: { jobtype: paths[1], detail: paths[2], id: jobCard.id }
            })
        }
    }

    // Handle call button click
    const handleCallPress = () => {
        const dialNumber = jobCard.phoneDial || jobCard.phoneNumber.replace(/[^0-9+]/g, '')
        if (onCallPress) {
            onCallPress()
        } else {
            if (dialNumber) {
                Linking.openURL(`tel:${dialNumber}`)
            }
        }
    }

    // Format salary
    const formattedSalary = jobCard.priceDisplay
        ? jobCard.priceDisplay
        : (jobCard.salaryMin > 0 || jobCard.salaryMax > 0)
            ? `${jobCard.salaryMin} - ${jobCard.salaryMax} triệu/ tháng`
            : 'Thỏa thuận'

    const serviceDisplay = getServiceCardDisplay(jobCard.serviceTypes)
    const serviceTypes = jobCard.serviceTypes || []
    const hasHot = serviceTypes.includes(SERVICE_DISPLAY.HOT)
    const hasUrgent = serviceTypes.includes(SERVICE_DISPLAY.URGENT)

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
            <View className="gap-[8px]">
                {/* Header: Logo + Title + Badges */}
                <View className="flex-row gap-[8px]">
                    {/* Logo company */}
                    <View className="w-[80px] h-[80px] bg-white border border-[#dadcdf] rounded-[4px] p-[4px] overflow-hidden flex-shrink-0">
                        <Image
                            source={
                                !jobCard.companyName || jobCard.isCompany === false
                                    ? require(`@/assets/images/default-logo-business.png`)
                                    : typeof jobCard.companyLogo === 'string' && jobCard.companyLogo
                                        ? { uri: jobCard.companyLogo }
                                        : typeof jobCard.companyLogo === 'number'
                                            ? jobCard.companyLogo
                                            : require(`@/assets/images/default-logo-business.png`)
                            }
                            style={styles.imageLogo}
                            contentFit="cover"
                        />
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
                            {jobCard.jobTitle}
                        </Text>
                    </View>
                </View>

                {/* Company Name */}
                {jobCard.companyName && jobCard.isCompany !== false && (
                    <View className="flex-row items-center gap-[4px] h-[20px]">
                        <Text className="text-[13px] font-bold text-[#ff641e]">Đối tác</Text>
                        <View className="h-[16px] w-[1px] bg-[#dadcdf]" />
                        <Text numberOfLines={1} className="flex-1 text-[13px] text-[#212325]" style={styles.lineHeightMedium}>
                            {jobCard.companyName}
                        </Text>
                    </View>
                )}

                {/* Salary */}
                <Text className="text-[16px] font-bold text-[#bf1d28]" style={styles.lineHeightLarge}>
                    {formattedSalary}
                </Text>

                {/* Job Category & Location */}
                <View className="gap-[8px]">
                    {/* Category */}
                    <View className="flex-row items-center gap-[4px]">
                        <Icon name="BriefcaseBusiness" size={16} color="#64646d" />
                        <Text className="text-[12px] text-[#64646d]" style={styles.lineHeightSmall}>{jobCard.jobCategory}</Text>
                    </View>

                    {/* Location */}
                    <View className="flex-row items-center gap-[4px]">
                        <Icon name="MapPin" size={16} color="#64646d" />
                        <Text numberOfLines={1} className="flex-1 text-[12px] text-[#64646d]" style={styles.lineHeightSmall}>
                            {jobCard.location}
                        </Text>
                    </View>
                </View>

                {/* Divider */}
                <View className="h-[1px] bg-[#e3e3e5]" />

                {/* Benefits */}
                {jobCard.benefits.length > 0 && (
                    <View className="gap-[4px]">
                        {jobCard.benefits.slice(0, 3).map((benefit, index) => (
                            <BenefitItem key={`benefit-${index}`} text={benefit} />
                        ))}
                    </View>
                )}
            </View>

            {/* Action Buttons */}
            <View className="flex-row gap-[8px]">
                {/* Apply Button */}
                <TouchableOpacity
                    className="flex-1 bg-[#084ab9] rounded-[8px] px-[12px] py-[5.5px] items-center justify-center"
                    onPress={handleCardPress}
                    activeOpacity={0.8}
                >
                    <Text className="text-[14px] font-bold text-white" style={styles.lineHeightTiny}>Ứng tuyển</Text>
                </TouchableOpacity>

                {/* Call Button */}
                {!!jobCard.phoneNumber && (
                    <TouchableOpacity
                        className="flex-1 border border-[#084AB9] rounded-[8px] px-[12px] py-[5.5px] flex-row items-center justify-center gap-[8px]"
                        onPress={handleCallPress}
                        activeOpacity={0.8}
                    >
                        <Icon name="Phone" size={17} color="#084AB9" />
                        <Text className="text-[14px] font-bold text-[#084AB9]" style={styles.lineHeightTiny}>{jobCard.phoneNumber}</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Time Posted */}
            <View className="flex-row items-center justify-end gap-[4px]">
                <Icon name="Clock" size={16} color="#64646d" />
                <Text className="text-[12px] text-[#64646d]" style={styles.lineHeightSmall}>{jobCard.postedTime}</Text>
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