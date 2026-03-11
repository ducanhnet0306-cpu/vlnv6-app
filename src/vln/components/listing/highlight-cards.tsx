import React, { memo } from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { View, Text } from '@/components/ui/themed';
import { Icon } from '@/components/ui/icon';
import colors from '@/constants/colors';

// Gradient: Việc làm tốt nhất.
// linear-gradient(339deg, rgba(255,255,255,0) -7.63%, rgba(255,243,198,0.31) 53.86%, #FFEDAB 143.19%), #ECFAFF
// 339deg → bắt đầu ở góc dưới phải (transparent), kết thúc ở góc trên trái (màu vàng).
// Các điểm dừng nằm ngoài biên được ánh xạ lại: khoảng -7.63%→143.19% → 0% ≈ rgba(255,243,198,0.04), 100% ≈ rgba(255,238,175,0.67).
const GRADIENT_BEST = {
    base: '#ECFAFF' as const,
    colors: ['rgba(255,255,255,0)', 'rgba(255,243,198,0.31)', 'rgba(255,238,175,0.67)'] as const,
    locations: [0, 0.41, 1] as const,
    titleColor: '#000'
};

// Gradient: Việc làm phù hợp.
// linear-gradient(339deg, rgba(255,255,255,0) 14.75%, rgba(161,255,174,0.20) 100.1%), #F6FCFF
// 339deg → bắt đầu ở góc dưới phải (transparent), kết thúc ở góc trên trái (màu xanh lá).
const GRADIENT_SUITABLE = {
    base: '#F6FCFF' as const,
    colors: ['rgba(255,255,255,0)', 'rgba(161,255,174,0.25)'] as const,
    locations: [0.15, 1] as const,
    titleColor: '#0B7A4A'
};

export type HighlightCardProps = {
    title: string;
    description?: string;
    bullets?: string[];
    variant?: 'best' | 'suitable';
};

const HighlightCards = memo(function SingleCard({
    title,
    description,
    bullets = [],
    variant = 'best',
}: HighlightCardProps) {
    const g = variant === 'best' ? GRADIENT_BEST : GRADIENT_SUITABLE;

    return (
        // Màu nền cơ bản ở View ngoài, gradient phủ lên trên.
        <View style={[styles.wrapper, { backgroundColor: g.base }]}>
            <LinearGradient
                colors={g.colors}
                locations={g.locations}
                start={{ x: 0.69, y: 1 }}
                end={{ x: 0.31, y: 0 }}
                style={styles.gradient}
            >
                <Text className="text-[18px] leading-[26px] font-bold mb-1" style={{ color: g.titleColor ?? colors.default }}>
                    {title}
                </Text>

                {description ? (
                    <Text className="text-[12px] font-normal leading-4 text-[#454749] mb-2">{description}</Text>
                ) : null}

                <View className="flex-row gap-2">
                    {bullets.map((b) => (
                        <View key={b} className="flex-row items-center gap-1 mb-1">
                            <Icon name="BadgeCheck" size={14} color='#ffffff' fill='#078959' strokeWidth={2} />
                            <Text className="text-[12px] text-[#000]">{b}</Text>
                        </View>
                    ))}
                </View>
            </LinearGradient>
        </View>
    );
});

export default HighlightCards;

const styles = StyleSheet.create({
    wrapper: {
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        overflow: 'hidden',
        minHeight: 110,
    },
    gradient: {
        flex: 1,
        paddingHorizontal: 12,
        paddingVertical: 12,
        justifyContent: 'space-between',
        gap: 8,
    },
});
