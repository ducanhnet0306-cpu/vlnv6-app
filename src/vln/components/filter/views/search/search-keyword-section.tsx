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

const HOT_TITLE = 'Các vị trí đang hot';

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

interface KeywordItemProps {
    label: string;
    prefix?: string;
    onPress: (label: string) => void;
}

interface SuggestionGroupProps {
    title: string;
    items: string[];
    prefix?: string;
    onSelectItem: (label: string) => void;
}

interface Props {
    value: string;
    onChange: (value: string) => void;
}

const KeywordItem: React.FC<KeywordItemProps> = React.memo(({ label, prefix, onPress }) => {
    const handlePress = useCallback(() => onPress(label), [label, onPress]);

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

const KeywordSection: React.FC<Props> = ({ value, onChange }) => {
    const inputRef = useRef<TextInput>(null);

    useEffect(() => {
        const timer = setTimeout(() => inputRef.current?.focus(), 150);
        return () => clearTimeout(timer);
    }, []);

    // Chọn gợi ý để đổ nhanh vào ô tìm kiếm.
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
                title="Từ khóa tìm kiếm gần đây"
                items={RECENT_KEYWORDS}
                onSelectItem={handleSelectItem}
            />

            <SuggestionGroup
                title={HOT_TITLE}
                items={HOT_KEYWORDS}
                prefix="# "
                onSelectItem={handleSelectItem}
            />
        </ScrollView>
    );
};

export default React.memo(KeywordSection);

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
    group: {
        gap: 8,
    },
    groupTitle: {
        fontSize: 16,
        fontWeight: '400',
        color: '#595959',
        letterSpacing: 0.4,
    },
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
