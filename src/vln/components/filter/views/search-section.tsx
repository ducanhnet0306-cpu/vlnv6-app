import { Icon } from '@/components/ui/icon';
import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const COLLAPSED_HEIGHT = 52;

interface SearchSectionProps {
    isActive: boolean;
    onPress: () => void;
    label: string;
    summary: string | null;
    children: React.ReactNode;
}

/**
 * Reusable accordion card for the search filter main view.
 *
 * Collapsed  → fixed height 52 px: label + value summary + ChevronDown
 * Expanded   → flex: 1, occupies remaining space, renders children
 *
 * Total height of all 3 sections stays constant because the expanded
 * section takes flex:1 while collapsed siblings have a fixed height.
 */
const SearchSection: React.FC<SearchSectionProps> = React.memo(
    ({ isActive, onPress, label, summary, children }) => {

        const summaryText = useMemo(() => {
            return label === "Tìm kiếm theo từ khóa" ? "Thêm từ khóa" :
                label === "Khu vực" ? "Thêm khu vực" : "Thêm ngành nghề";
        }, [label]);

        return (
            <View style={[styles.card, isActive ? styles.expanded : styles.collapsed]}>
                {/* Header row — always visible, acts as the "collapse handle" */}
                {isActive ?
                    (
                        <View style={styles.content}>{children}</View>
                    ) :
                    (
                        <TouchableOpacity
                            style={styles.header}
                            onPress={onPress}
                            activeOpacity={0.7}
                            disabled={isActive}
                        >
                            <Text style={[styles.label, isActive && styles.labelActive]} numberOfLines={1}>
                                {label}
                            </Text>
                            {summary ? (
                                <Text style={styles.summary} numberOfLines={1}>
                                    {summary}
                                </Text>
                            ) : <Text style={styles.summary} numberOfLines={1}>+ {summaryText}</Text>}
                        </TouchableOpacity>
                    )}
            </View>
        );
    }
);

SearchSection.displayName = 'SearchSection';
export default SearchSection;

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#ffffff',
        borderRadius: 18,
        overflow: 'hidden',
    },
    collapsed: {
        height: COLLAPSED_HEIGHT,
        justifyContent: 'center',
    },
    expanded: {
        flex: 1,
    },
    header: {
        height: COLLAPSED_HEIGHT,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        gap: 8,
    },
    label: {
        flex: 1,
        fontSize: 15,
        fontWeight: '700',
        color: '#212325',
    },
    labelActive: {
        color: '#1C1C1E',
    },
    summary: {
        fontSize: 13,
        color: '#8E8E93',
        maxWidth: 160,
        textAlign: 'right',
    },
    content: {
        flex: 1,
    },
});
