import { BlingFill } from '@/components/icons/bling-fill';
import { LightningFill } from '@/components/icons/lightning-fill';
import React from 'react';
import { Text, View } from 'react-native';

export type BadgeType = 'hot' | 'urgent';
export interface BadgeProps {
    type: BadgeType;
}

export function Badge({ type }: BadgeProps) {
    if (type === 'hot') {
        return (
            <View className="flex-row items-center justify-center px-[10px] h-5 rounded-lg gap-0.5 bg-[#d90000]">
                <BlingFill width={12} height={12} color="#ffffff" />
                <Text className="text-white font-bold text-xs" style={{ color: '#ffffff' }}>
                    Hot
                </Text>
            </View>
        );
    } else {
        return (
            <View className="flex-row items-center justify-center px-[10px] h-5 rounded-lg gap-0.5 bg-[#017a35]">
                <LightningFill width={6} height={12} />
                <Text className="text-white font-bold text-xs" style={{ color: '#ffffff' }}>
                    Gấp
                </Text>
            </View>
        );
    }
}

