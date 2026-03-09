import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { HuyChuong2Icon } from '../icons/huy-chuong-2';
import { LightningStatusIcon } from '../icons/lightning-status';

export type ProfileField = {
    label: string;
    value?: string | number | null;
    span?: 'half' | 'full';
};

export type ProfileCardNewProps = {
    name: string;
    avatar?: any;
    badge?: string;
    status?: string;
    statusColor?: string;
    fields?: ProfileField[];
};

const AvatarPlaceholder = require('@/assets/images/default-logo-business.png');

export const ProfileCardNew: React.FC<ProfileCardNewProps> = ({
    name,
    avatar,
    badge = 'Hồ sơ tốt',
    status = 'Sẵn sàng đi làm ngay',
    statusColor = '#16a34a',
    fields = [],
}) => {
    const renderFields = () => {
        const nodes: React.ReactNode[] = [];
        let i = 0;

        while (i < fields.length) {
            const f = fields[i];
            const next = fields[i + 1];

            if (f.span === 'half' && next && next.span === 'half') {
                // Render 2-column row
                nodes.push(
                    <View key={`pair-${i}`} style={styles.fieldRow}>
                        <View style={styles.fieldHalf}>
                            <Text style={styles.fieldLabel}>{f.label}</Text>
                            <Text style={styles.fieldValue}>{f.value ?? 'Đang cập nhật'}</Text>
                        </View>
                        <View style={styles.fieldHalf}>
                            <Text style={styles.fieldLabel}>{next.label}</Text>
                            <Text style={styles.fieldValue}>{next.value ?? 'Đang cập nhật'}</Text>
                        </View>
                    </View>
                );
                i += 2;
            } else {
                // Render full-width row
                nodes.push(
                    <View key={`field-${i}`} style={styles.fieldRowFull}>
                        <Text style={styles.fieldLabel}>{f.label}</Text>
                        <Text style={styles.fieldValue}>{f.value ?? 'Đang cập nhật'}</Text>
                    </View>
                );
                i++;
            }
        }

        return nodes;
    };

    return (
        <View style={styles.wrapper}>
            <View style={styles.container}>
                {/* Avatar - positioned to overlap border-top */}
                <View style={styles.avatarContainer}>
                    <Image
                        source={avatar ?? AvatarPlaceholder}
                        style={styles.avatar}
                        resizeMode="cover"
                    />
                </View>

                {/* Content */}
                <View style={styles.content}>
                    {/* Name and badges */}
                    <View style={styles.header}>
                        <Text style={styles.name}>{name}</Text>

                        <View style={styles.badge}>
                            <HuyChuong2Icon size={13} color="#ffffff" />
                            <Text style={styles.badgeText}>{badge}</Text>
                        </View>

                        <View style={styles.status}>
                            <LightningStatusIcon width={16} height={16} />
                            <Text style={[styles.statusText, { color: statusColor }]}>
                                {status}
                            </Text>
                        </View>
                    </View>

                    {/* Divider */}
                    {fields.length > 0 && <View style={styles.divider} />}

                    {/* Fields */}
                    {fields.length > 0 && (
                        <View style={styles.fieldsContainer}>
                            {renderFields()}
                        </View>
                    )}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        width: '96%',
        alignSelf: 'center',
    },
    container: {
        backgroundColor: '#FFFFFF',
        borderTopWidth: 32,
        borderTopColor: '#DDF2F7',
        borderRadius: 10,
        overflow: 'visible', // Allow avatar to overflow
        position: 'relative',
    },
    avatarContainer: {
        position: 'absolute',
        top: -20, // Negative to overlap border
        left: 20,
        zIndex: 10,
    },
    avatar: {
        width: 90,
        height: 90,
        borderRadius: 8,
        backgroundColor: '#f1f5f9',
        borderWidth: 4,
        borderColor: '#FFFFFF',
    },
    content: {
        paddingTop: 50, // Space for avatar (90px height - ~40px overlap)
        paddingHorizontal: 20,
        paddingBottom: 24,
    },
    header: {
        paddingLeft: 90, // Space for avatar width
        minHeight: 90,
        justifyContent: 'center',
    },
    name: {
        fontSize: 20,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 8,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        backgroundColor: '#2563eb',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 16,
        marginBottom: 6,
    },
    badgeText: {
        fontSize: 11,
        fontWeight: '500',
        color: '#FFFFFF',
        marginLeft: 4,
    },
    status: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusText: {
        fontSize: 11,
        fontWeight: '600',
        marginLeft: 4,
    },
    divider: {
        height: 2,
        backgroundColor: '#fbbcca',
        marginTop: 20,
        marginBottom: 12,
    },
    fieldsContainer: {},
    fieldRow: {
        flexDirection: 'row',
        paddingVertical: 8,
    },
    fieldRowFull: {
        paddingVertical: 8,
    },
    fieldHalf: {
        flex: 1,
        paddingRight: 12,
    },
    fieldLabel: {
        fontSize: 14,
        fontWeight: '700',
        color: '#4b5563',
        marginBottom: 2,
        lineHeight: 20,
    },
    fieldValue: {
        fontSize: 15,
        fontWeight: '400',
        color: '#111827',
        lineHeight: 22,
    },
});

export default ProfileCardNew;
