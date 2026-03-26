import SearchInput from '@/components/ui/search-input';
import React, { useCallback, useEffect, useRef } from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

// ─── Mock data ────────────────────────────────────────────────────────────────

const SUGGESTIONS: string[] = [
    'Nhân viên kinh doanh',
    'Kế toán tổng hợp',
    'Lập trình viên React Native',
    'Nhân viên marketing',
];

const RECENT_KEYWORDS: string[] = [
    'Frontend developer',
    'Kế toán',
    'Nhân sự',
];

const HOT_KEYWORDS: string[] = [
    'Java developer',
    'Tài xế',
    'Thu ngân',
    'Nhân viên giao hàng',
    'Điều dưỡng',
];

// ─── KeywordItem ──────────────────────────────────────────────────────────────

interface KeywordItemProps {
    label: string;
    prefix?: string;
    onPress: (label: string) => void;
}

const KeywordItem: React.FC<KeywordItemProps> = React.memo(({ label, prefix, onPress }) => {
    const handlePress = useCallback(() => onPress(prefix ? label : label), [label, prefix, onPress]);

    return (
        <Pressable
            style={({ pressed }) => [styles.keywordItem, pressed && styles.keywordItemPressed]}
            onPress={handlePress}
        >
            <Text style={styles.keywordText}>
                {prefix ? <Text style={styles.prefix}>{prefix}</Text> : null}
                {label}
            </Text>
        </Pressable>
    );
});
KeywordItem.displayName = 'KeywordItem';

// ─── SuggestionGroup ──────────────────────────────────────────────────────────

interface SuggestionGroupProps {
    title: string;
    items: string[];
    prefix?: string;
    onSelectItem: (label: string) => void;
}

const SuggestionGroup: React.FC<SuggestionGroupProps> = React.memo(
    ({ title, items, prefix, onSelectItem }) => (
        <View style={styles.group}>
            <Text style={styles.groupTitle}>{title}</Text>
            {items.map((item) => (
                <KeywordItem
                    key={item}
                    label={item}
                    prefix={prefix}
                    onPress={onSelectItem}
                />
            ))}
        </View>
    ),
);
SuggestionGroup.displayName = 'SuggestionGroup';

// ─── KeywordSection ───────────────────────────────────────────────────────────

interface Props {
    value: string;
    onChange: (v: string) => void;
}

const KeywordSection: React.FC<Props> = ({ value, onChange }) => {
    const inputRef = useRef<TextInput>(null);

    useEffect(() => {
        const timer = setTimeout(() => inputRef.current?.focus(), 150);
        return () => clearTimeout(timer);
    }, []);

    // Selecting a suggestion fills the input
    const handleSelectItem = useCallback((label: string) => onChange(label), [onChange]);

    return (
        <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
        >
            <Text style={styles.sectionTitle}>Tìm kiếm theo từ khóa</Text>

            <SearchInput value={value} onChange={onChange} inputRef={inputRef} />

            <SuggestionGroup
                title="Gợi ý tìm kiếm"
                items={SUGGESTIONS}
                onSelectItem={handleSelectItem}
            />

            <SuggestionGroup
                title="Từ khoá tìm kiếm gần đây"
                items={RECENT_KEYWORDS}
                onSelectItem={handleSelectItem}
            />

            <SuggestionGroup
                title="Các vị trí đang HOT 🔥"
                items={HOT_KEYWORDS}
                prefix="# "
                onSelectItem={handleSelectItem}
            />
        </ScrollView>
    );
};

export default React.memo(KeywordSection);

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    scroll: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingBottom: 16,
        gap: 16,
    },
    sectionTitle: {
        paddingTop: 13,
        fontSize: 20,
        fontWeight: '700',
        color: '#212325',
    },

    // ── SuggestionGroup ──
    group: {
        gap: 8,
    },
    groupTitle: {
        fontSize: 16,
        fontWeight: '400',
        color: '#595959',
        letterSpacing: 0.4,
    },

    // ── KeywordItem ──
    keywordItem: {
        paddingVertical: 8,
        paddingHorizontal: 4,
    },
    keywordItemPressed: {
        opacity: 0.5,
    },
    keywordText: {
        fontSize: 13,
        color: '#27272A',
    },
    prefix: {
        color: '#6B7280',
    },
});


