import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { View, Text } from '@/components/ui/themed';
import { Icon } from '@/components/ui/icon';

export type JobCardMetaProps = {
    salary?: string | null;
    jobType?: string | null;
    location?: string | null;
    timePosted?: string | null;
    isLiked?: boolean;
    onLikePress?: () => void;
    isListing?: boolean; // differentiate listing vs home
    showContact?: boolean; // only used when isListing === true
};

export const JobCardMeta: React.FC<JobCardMetaProps> = ({
    salary,
    jobType,
    location,
    timePosted,
    isLiked = false,
    onLikePress,
    isListing = false,
    showContact = false,
}) => {
    const showLike = !(isListing ? showContact : false) && Boolean(onLikePress);

    return (
        <View className="gap-2">
            {/* Salary */}
            <Text className="text-base font-bold text-[#CF1322]" style={styles.lineHeightLarge}>
                {salary}
            </Text>

            {/* Category */}
            <View className="flex-row items-center gap-1">
                <Icon name="BriefcaseBusiness" size={16} color="#64646d" />
                <Text className="text-xs text-text-muted" style={styles.lineHeightSmall}>{jobType}</Text>
            </View>

            {/* Location */}
            <View className="flex-row items-center gap-1">
                <Icon name="MapPin" size={16} color="#64646d" />
                <Text numberOfLines={1} className="flex-1 text-xs text-text-muted" style={styles.lineHeightSmall}>
                    {location}
                </Text>
            </View>

            {/* Time Posted */}
            <View className="flex-row items-center gap-1">
                <Icon name="Clock" size={16} color="#64646d" />
                <Text className="text-xs text-text-muted" style={styles.lineHeightSmall}>{timePosted}</Text>
            </View>

            {/* Like */}
            {showLike && (
                <Pressable
                    className="absolute -bottom-1 -right-1 border border-[#D9D9D9] rounded-full p-2"
                    onPress={onLikePress}
                    onPressIn={(event) => event.stopPropagation()}
                    hitSlop={6}
                    style={{ backgroundColor: isLiked ? '#1992F5' : 'transparent' }}
                >
                    {isLiked ? (
                        <Icon name="Heart" size={16} color="#FFFFFF" fill="#FFFFFF" strokeWidth={2} />
                    ) : (
                        <Icon name="Heart" size={16} color="#8C8C8C" fill="none" strokeWidth={2} />
                    )}
                </Pressable>
            )}
        </View>
    );
};

export default JobCardMeta;

const styles = StyleSheet.create({
    lineHeightLarge: {
        lineHeight: 22,
    },
    lineHeightSmall: {
        lineHeight: 18,
    },
});
