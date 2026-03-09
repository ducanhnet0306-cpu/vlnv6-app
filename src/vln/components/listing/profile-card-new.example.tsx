import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { ProfileCardNew } from './profile-card-new';

/**
 * Example usage of ProfileCardNew component
 * This component matches the design with avatar overlapping the border-top
 */
export default function ProfileCardNewExample() {
    const sampleFields = [
        { label: 'Giới tính', value: 'Nam', span: 'half' as const },
        { label: 'Độ tuổi', value: '25', span: 'half' as const },
        { label: 'Trình độ học vấn', value: 'Đại học', span: 'full' as const },
        { label: 'Ngành nghề ứng tuyển', value: 'Bán hàng tại quầy', span: 'full' as const },
        { label: 'Kinh nghiệm làm việc', value: 'Trên 5 năm', span: 'full' as const },
    ];

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
        >
            <ProfileCardNew
                name="Nguyễn Văn Nam"
                avatar={require('@/assets/images/default-logo-business.png')}
                badge="Hồ sơ tốt"
                status="Sẵn sàng đi làm ngay"
                statusColor="#16a34a"
                fields={sampleFields}
            />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    content: {
        paddingVertical: 40,
    },
});
