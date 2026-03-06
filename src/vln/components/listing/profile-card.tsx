import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { View, Text } from '@/components/ui/themed';
import { Image } from 'expo-image';
import { Icon } from '@/components/ui/icon';
import colors from '@/constants/colors';

export type ProfileField = {
    label: string;
    value?: string | number | null;
};

export type ProfileCardProps = {
    name: string;
    avatar?: any; // require(...) or URI
    status?: string; // small status badge text
    statusColor?: string;
    badges?: { text: string; icon?: string }[];
    fields?: ProfileField[];
    onPress?: () => void;
};

export const ProfileCard: React.FC<ProfileCardProps> = ({
    name,
    avatar,
    status,
    statusColor,
    badges = [],
    fields = [],
    onPress,
}) => {
    const Container: any = onPress ? TouchableOpacity : View;

    return (
        <Container style={styles.wrapper} onPress={onPress} activeOpacity={0.85}>
            <View style={styles.headerRow}>
                <Image
                    source={avatar ?? require('@/assets/images/avatar-placeholder.png')}
                    style={styles.avatar}
                    contentFit="cover"
                />

                <View style={styles.headerMeta}>
                    <Text style={styles.name}>{name}</Text>

                    <View style={styles.badgesRow}>
                        {badges.map((b) => (
                            <View key={b.text} style={styles.badgeItem}>
                                {b.icon ? <Icon name={b.icon as any} size={14} color={colors.primary} /> : null}
                                <Text style={styles.badgeText}>{b.text}</Text>
                            </View>
                        ))}
                    </View>

                    {status ? (
                        <View style={[styles.statusPill, { backgroundColor: statusColor ?? '#E6F7EB' }]}>
                            <Text style={styles.statusText}>{status}</Text>
                        </View>
                    ) : null}
                </View>
            </View>

            <View style={styles.fieldsWrap}>
                {fields.map((f) => (
                    <View key={f.label} style={styles.fieldRow}>
                        <Text style={styles.fieldLabel}>{f.label}</Text>
                        <Text style={styles.fieldValue}>{f.value ?? 'Đang cập nhật'}</Text>
                    </View>
                ))}
            </View>
        </Container>
    );
};

export default ProfileCard;

const styles = StyleSheet.create({
    wrapper: {
        backgroundColor: colors.white,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#ECECEC',
        padding: 12,
        overflow: 'hidden',
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    avatar: {
        width: 64,
        height: 64,
        borderRadius: 8,
        backgroundColor: colors.lightest,
    },
    headerMeta: {
        flex: 1,
    },
    name: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.heading,
        marginBottom: 6,
    },
    badgesRow: {
        flexDirection: 'row',
        gap: 8,
        flexWrap: 'wrap',
        marginBottom: 6,
    },
    badgeItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F4F7FF',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 14,
        gap: 6,
    },
    badgeText: {
        fontSize: 12,
        color: colors.text.darker,
    },
    statusPill: {
        marginTop: 2,
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        fontSize: 12,
        color: '#0B7A4A',
        fontWeight: '600',
    },
    fieldsWrap: {
        marginTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        paddingTop: 10,
    },
    fieldRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        paddingVertical: 6,
    },
    fieldLabel: {
        width: 110,
        fontSize: 12,
        color: colors.text.muted,
    },
    fieldValue: {
        flex: 1,
        fontSize: 13,
        color: colors.text.dark,
    },
});
