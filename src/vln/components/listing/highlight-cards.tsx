import React, { memo } from 'react';
import { StyleSheet } from 'react-native';
import { View, Text } from '@/components/ui/themed';
import { Icon } from '@/components/ui/icon';
import colors from '@/constants/colors';

export type HighlightCardProps = {
    title: string;
    description?: string;
    bullets?: string[];
    backgroundColor?: string;
    titleColor?: string;
    borderColor?: string;
    iconColor?: string;
};

export type HighlightCardsProps = {
    cards: HighlightCardProps[];
};

const SingleCard = memo(function SingleCard({
    title,
    description,
    bullets = [],
    backgroundColor,
    titleColor,
    borderColor,
    iconColor,
}: HighlightCardProps) {
    return (
        <View style={[styles.card, { backgroundColor, borderColor: borderColor ?? 'transparent' }]}>
            <Text style={[styles.title, { color: titleColor ?? colors.heading }]}>{title}</Text>
            {description ? <Text style={styles.desc}>{description}</Text> : null}

            <View style={styles.bulletsRow}>
                {bullets.map((b) => (
                    <View key={b} style={styles.bulletItem}>
                        <Icon name="Check" size={14} color={iconColor ?? colors.primary} strokeWidth={2} />
                        <Text style={styles.bulletText}>{b}</Text>
                    </View>
                ))}
            </View>
        </View>
    );
});

export const HighlightCards: React.FC<HighlightCardsProps> = ({ cards }) => {
    const firstTwo = cards.slice(0, 2);
    return (
        <View style={styles.container}>
            {firstTwo.map((c, idx) => (
                <View key={`${c.title}-${idx}`} style={styles.column}>
                    <SingleCard {...c} />
                </View>
            ))}
        </View>
    );
};

export default HighlightCards;

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        gap: 12,
        paddingHorizontal: 16,
        marginBottom: 12,
    },
    column: {
        flex: 1,
        minWidth: 0,
    },
    card: {
        borderRadius: 12,
        borderWidth: 1,
        paddingVertical: 12,
        paddingHorizontal: 12,
        minHeight: 110,
        justifyContent: 'space-between',
    },
    title: {
        fontSize: 20,
        lineHeight: 26,
        fontWeight: '700',
        marginBottom: 6,
    },
    desc: {
        fontSize: 12,
        lineHeight: 16,
        color: colors.text.darker,
        marginBottom: 8,
    },
    bulletsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    bulletItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginRight: 12,
        marginBottom: 6,
    },
    bulletText: {
        fontSize: 12,
        color: colors.text.darker,
    },
});
