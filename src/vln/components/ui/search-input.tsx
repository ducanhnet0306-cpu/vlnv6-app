import { Icon } from '@/components/ui/icon';
import React, { useCallback } from 'react';
import {
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
    type StyleProp,
    type ViewStyle,
} from 'react-native';

// ─── SearchInput ──────────────────────────────────────────────────────────────

export interface SearchInputProps {
    value: string;
    onChange: (v: string) => void;
    inputRef?: React.RefObject<TextInput | null>;
    /**
     * 'pill' (default) — white bg, blue border, icon right
     * 'bar'            — gray bg, no border, icon left
     */
    variant?: 'pill' | 'bar';
    placeholder?: string;
    autoFocus?: boolean;
    style?: StyleProp<ViewStyle>;
}

const SearchInput: React.FC<SearchInputProps> = React.memo(
    ({ value, onChange, inputRef, variant = 'pill', placeholder, autoFocus, style }) => {
        const handleClear = useCallback(() => onChange(''), [onChange]);
        const isBar = variant === 'bar';

        const clearBtn = (
            <TouchableOpacity
                onPress={handleClear}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
                <Icon name="X" size={isBar ? 14 : 16} color={isBar ? '#8E8E93' : '#9CA3AF'} />
            </TouchableOpacity>
        );

        const searchIcon = (
            <Icon name="Search" size={16} color={isBar ? '#8E8E93' : '#BFBFBF'} />
        );

        return (
            <View
                style={[
                    styles.inputWrapper,
                    isBar ? styles.inputWrapperBar : styles.inputWrapperPill,
                    style,
                ]}
            >
                {isBar && searchIcon}
                <TextInput
                    ref={inputRef}
                    style={[styles.textInput, isBar && styles.textInputBar]}
                    value={value}
                    onChangeText={onChange}
                    placeholder={
                        placeholder ?? (isBar ? 'Tìm kiếm...' : 'Tìm kiếm theo từ khoá...')
                    }
                    placeholderTextColor={isBar ? '#C7C7CC' : '#9CA3AF'}
                    returnKeyType="search"
                    autoFocus={autoFocus}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                />
                {isBar
                    ? value.length > 0 ? clearBtn : null
                    : value.length > 0 ? clearBtn : searchIcon}
            </View>
        );
    },
);
SearchInput.displayName = 'SearchInput';

export default SearchInput;

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    /** Default: pill shape — white bg, blue border, icon right */
    inputWrapperPill: {
        backgroundColor: '#FFFFFF',
        borderRadius: 32,
        borderWidth: 1,
        borderColor: '#4D7BFF',
        paddingHorizontal: 16,
        paddingVertical: 12,
        height: 48,
    },
    /** Bar shape — light gray bg, no border, icon left */
    inputWrapperBar: {
        backgroundColor: '#F4F3F6',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    textInput: {
        flex: 1,
        fontSize: 13,
        color: '#27272A',
        padding: 0,
    },
    textInputBar: {
        fontSize: 14,
        color: '#1C1C1E',
    },
});
