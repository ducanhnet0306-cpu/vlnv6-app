import React, { useCallback, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { Text } from '@/components/ui/themed';
import { toast } from '@/components/ui/toast';
import { Icon } from '@/components/ui/icon';
import { getEncryptedPhone } from '@/lib/utils/encrypt-phone';

interface ActionBarProps {
    phone?: string;
    classifiedId?: number;
    isDetail?: boolean;
    onApply?: () => void;
    handleLike?: () => void;
    isLiked?: boolean;
}

export default function ActionBar({ phone, classifiedId, isDetail, onApply, handleLike, isLiked }: ActionBarProps) {
    const [isLoading, setIsLoading] = useState(false);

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

    return (
        <View className="flex-row items-center justify-end gap-2 w-full">
            <Pressable
                className="bg-[#1992F5] rounded-3xl py-2 px-4 self-stretch items-center"
                style={{ width: isDetail ? '90%' : '50%' }}
                onPress={handleApply}
            >
                <Text className="text-white font-semibold text-sm">Ứng tuyển</Text>
            </Pressable>

            <Pressable
                className="flex-row items-center justify-center gap-2 border border-[#D9D9D9] rounded-full py-2 px-2"
                onPress={handleCall}
                disabled={isLoading}
            >
                <Icon name="Phone" size={16} color="#8C8C8C" strokeWidth={2} />
            </Pressable>

            {!isDetail && (
                <Pressable
                    className="flex-row items-center justify-center gap-2 border border-[#D9D9D9] rounded-full py-2 px-2"
                    onPress={handleLike}
                    disabled={isLoading}
                    style={{ backgroundColor: isLiked ? '#1992F5' : 'transparent' }}
                >
                    {isLiked ? (
                        <Icon name="Heart" size={16} color="#FFFFFF" fill='#FFFFFF' strokeWidth={2} />
                    ) : (
                        <Icon name="Heart" size={16} color="#8C8C8C" fill='none' strokeWidth={2} />
                    )}
                </Pressable>
            )}
        </View>
    );
}
