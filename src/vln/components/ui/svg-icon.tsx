import React, { memo, useMemo } from 'react';
import JobsIcons from '@/assets/icons/jobs';
import LogoIcons from '@/assets/icons/logo';
import colors from '@/constants/colors';
import { View } from '@/components/ui/themed';
import { Icon } from './icon';

export type SvgIconProps = {
    id?: number | string;
    type?: 'job' | 'logo'; // Có thể mở rộng thêm các loại icon khác trong tương lai
    size?: number;
    color?: string;
    // Dự phòng icon từ thư viện lucide
    fallback?: string;
};

function SvgIconComponent({ id, type = 'job', size = 40, color, fallback = 'Briefcase' }: SvgIconProps) {
    const Comp = useMemo(() => {
        if (id == null) return null;
        const key = String(id);
        return type === 'job' ? JobsIcons[key] : LogoIcons[key];
    }, [id, type]);

    if (Comp) {
        return (
            <View>
                <Comp width={size} height={size} fill={color || 'none'} />
            </View>
        );
    }

    // Dự phòng nếu không tìm thấy icon, sẽ hiển thị icon fallback (ví dụ: Briefcase) với màu sắc và kích thước đã định.
    return <Icon name={fallback as any} size={Math.round(size * 0.6)} color={color || colors.primary} />;
}

// Memoize toàn bộ component để tránh re-render không cần thiết khi props không đổi.
export const SvgIcon = memo(SvgIconComponent, (prev, next) => {
    return (
        prev.id === next.id &&
        prev.type === next.type &&
        prev.size === next.size &&
        prev.color === next.color &&
        prev.fallback === next.fallback
    );
});

export default SvgIcon;
