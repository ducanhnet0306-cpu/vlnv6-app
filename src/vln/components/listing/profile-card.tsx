import React from 'react';
import { TouchableOpacity, View as RNView } from 'react-native';
import { View, Text } from '@/components/ui/themed';
import { Image } from 'expo-image';
import { HuyChuong2Icon } from '../icons/huy-chuong-2';
import { LightningStatusIcon } from '../icons/lightning-status';

export type ProfileField = {
    label: string;
    value?: string | number | null;
    span?: 'half' | 'full';
};

const AvatarPlaceholder = require('@/assets/images/default-logo-business.png');

export type ProfileCardProps = {
    name: string;
    avatar?: any;
    status?: string;
    statusDotColor?: string;
    fields?: ProfileField[];
    onPress?: () => void;
};

export const ProfileCard: React.FC<ProfileCardProps> = ({
    name,
    avatar,
    status,
    statusDotColor,
    fields = [],
    onPress,
}) => {
    const renderFields = () => {
        const nodes: React.ReactNode[] = [];
        let i = 0;

        while (i < fields.length) {
            const f = fields[i];
            const next = fields[i + 1];

            if (f.span === 'half' && next && next.span === 'half') {
                nodes.push(
                    <View key={`pair-${i}`} className="flex-row py-2">
                        <View className="flex-1 pr-4">
                            <Text className="text-sm font-semibold text-[#454749] mb-0.5">
                                {f.label}
                            </Text>
                            <Text className="text-sm text-black">
                                {f.value ?? 'Đang cập nhật'}
                            </Text>
                        </View>

                        <View className="flex-1 pl-4">
                            <Text className="text-sm font-semibold text-[#454749] mb-0.5">
                                {next.label}
                            </Text>
                            <Text className="text-sm text-black">
                                {next.value ?? 'Đang cập nhật'}
                            </Text>
                        </View>
                    </View>
                );

                i += 2;
            } else {
                nodes.push(
                    <View key={f.label} className="py-2">
                        <Text className="text-sm font-semibold text-[#454749] mb-0.5">
                            {f.label}
                        </Text>

                        <Text className="text-sm text-black">
                            {f.value ?? 'Đang cập nhật'}
                        </Text>
                    </View>
                );

                i++;
            }
        }

        return nodes;
    };

    const Wrapper = onPress ? TouchableOpacity : View;

    return (
        <Wrapper
            onPress={onPress}
            className="bg-white rounded-[10px] border-t-[32px] border-t-[#DDF2F7] pt-[33px] px-4 pb-6"
        >
            {/* Header */}
            <View className="flex-row items-center gap-6">
                <Image
                    source={avatar ?? AvatarPlaceholder}
                    contentFit="cover"
                    style={{
                        width: 48,
                        height: 48,
                        borderRadius: 24,
                        backgroundColor: '#f1f5f9',
                    }}
                />

                <View className="flex-1">
                    <Text className="text-base font-bold text-black mb-1">
                        {name}
                    </Text>

                    <View className="flex-row items-center gap-2 mb-1">
                        <View className="flex-row items-center bg-primary px-3 py-[2px] rounded-full gap-1">
                            <HuyChuong2Icon size={12} color="#fff" />
                            <Text className="text-xs text-white font-medium">
                                Hồ sơ tốt
                            </Text>
                        </View>
                    </View>

                    {status && (
                        <View className="flex-row items-center gap-1">
                            <LightningStatusIcon width={16} height={16} />

                            <Text
                                className="text-xs font-medium"
                                style={{ color: statusDotColor ?? '#16a34a' }}
                            >
                                {status}
                            </Text>
                        </View>
                    )}
                </View>
            </View>

            {/* Divider */}
            {fields.length > 0 && (
                <RNView className="h-[1px] bg-[#E5E7EB] my-6" />
            )}

            {/* Fields */}
            {fields.length > 0 && (
                <View className="gap-1">
                    {renderFields()}
                </View>
            )}
        </Wrapper>
    );
};