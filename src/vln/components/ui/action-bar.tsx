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
        <View className="flex-row items-center gap-2">
            <Pressable
                className="bg-[#0037CD] rounded-lg py-[10px] px-4 w-[88%] self-stretch items-center"
                onPress={() => (onApply ? onApply() : toast.info('Tính năng sắp ra mắt. Vui lòng thử lại sau.'))}
            >
                <Text className="text-white font-semibold text-sm">Ứng tuyển</Text>
            </Pressable>
            <Pressable
                className="flex-1 flex-row items-center justify-center gap-2 border border-[#0037CD] rounded-lg py-[10px] px-4"
                onPress={handleCall}
                disabled={isLoading}
            >
                {isLoading ? (
                    <ActivityIndicator size={16} color="#0037CD" />
                ) : (
                    <Icon name="Phone" size={16} color="#0037CD" />
                )}
            </Pressable>
        </View>
    );
}
