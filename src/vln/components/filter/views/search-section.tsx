import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Icon } from '@/components/ui/icon';

const COLLAPSED_HEIGHT = 52;

interface SearchSectionProps {
    isActive: boolean;
    onPress: () => void;
    label: string;
    summary: string | null;
    children: React.ReactNode;
}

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

/**
 * Thẻ accordion tái sử dụng cho giao diện tìm kiếm nhanh.
 * - Collapsed: chiều cao cố định 52 px (label + summary).
 * - Expanded: chiếm không gian còn lại (flex:1) và render nội dung con.
 */
const SearchSection: React.FC<SearchSectionProps> = React.memo(
    ({ isActive, onPress, label, summary, children }) => {

        const summaryText = useMemo(() => {
            const map: Record<string, string> = {
                'Tìm kiếm theo từ khóa': 'Thêm từ khóa',
                'Khu vực': 'Thêm khu vực',
                'Ngành nghề': 'Thêm ngành nghề',
            };
            return map[label] ?? 'Thêm';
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


