import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, View } from 'react-native';
import { Text } from '@/components/ui/themed';
import { toast } from '@/components/ui/toast';
import { Icon } from '@/components/ui/icon';
import { getEncryptedPhone } from '@/lib/utils/encrypt-phone';

interface ActionBarProps {
    phone?: string;
    classifiedId?: number;
    onApply?: () => void;
}

export default function ActionBar({ phone, classifiedId, onApply }: ActionBarProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [isLiked, setIsLiked] = useState(false);

    const handleApply = useCallback(() => {
        if (onApply) onApply();
        else toast.info('Tính năng sắp ra mắt. Vui lòng thử lại sau.');
    }, [onApply]);

    const handleCall = useCallback(async () => {
        if (!phone && !classifiedId) return;
        try {
            setIsLoading(true);
            // Nếu số điện thoại chỉ chứa chữ số hoặc có dấu +, gọi trực tiếp
            const plainPhonePattern = /^[+0-9()\-\s]+$/;
            if (phone && plainPhonePattern.test(phone)) {
                await Linking.openURL(`tel:${phone.replace(/[^+0-9]/g, '')}`);
                return;
            }

            // Xử lý giải mã số điện thoại trước khi gọi
            if (classifiedId && phone) {
                const decryptedPhone = await getEncryptedPhone(classifiedId, phone);
                if (decryptedPhone) {
                    await Linking.openURL(`tel:${decryptedPhone}`);
                }
            }
        } catch (e) {
            toast.error('Không thể lấy số điện thoại. Vui lòng thử lại.');
        } finally {
            setIsLoading(false);
        }
    }, [phone, classifiedId]);

    const handleLike = useCallback(() => {
        setIsLiked((prev) => !prev);
        toast.info('Tính năng sắp ra mắt. Vui lòng thử lại sau.');
    }, [isLiked]);

    return (
        <View className="flex-row items-center justify-between gap-2 w-full">
            <Pressable
                className="bg-[#38AE96] rounded-3xl py-[10px] px-4 w-[75%] self-stretch items-center"
                onPress={handleApply}
            >
                <Text className="text-white font-semibold text-sm">Ứng tuyển</Text>
            </Pressable>

            <Pressable
                className="flex-row items-center justify-center gap-2 border border-[#38AE96] rounded-full py-[10px] px-[10px]"
                onPress={handleCall}
                disabled={isLoading}
            >
                <Icon name="Phone" size={16} color="#38AE96" />
            </Pressable>

            <Pressable
                className="flex-row items-center justify-center gap-2 border border-[#38AE96] rounded-full py-[10px] px-[10px]"
                onPress={handleLike}
                disabled={isLoading}
            >
                <Icon name="Heart" size={16} color={isLiked ? "#FF0000" : "#38AE96"} />
            </Pressable>
        </View>
    );
}
