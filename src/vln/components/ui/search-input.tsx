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
        * 'bar'            — same as pill, only border color differs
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
                <Icon name="X" size={16} color="#9CA3AF" />
            </TouchableOpacity>
        );

        const searchIcon = (
            <Icon name="Search" size={16} color="#BFBFBF" />
        );

        return (
            <View
                style={[
                    styles.inputWrapper,
                    isBar ? styles.inputWrapperBar : styles.inputWrapperPill,
                    style,
                ]}
            >
                <TextInput
                    ref={inputRef}
                    style={styles.textInput}
                    value={value}
                    onChangeText={onChange}
                    placeholder={
                        placeholder ?? (isBar ? 'Tìm kiếm...' : 'Tìm kiếm theo từ khoá...')
                    }
                    placeholderTextColor="#9CA3AF"
                    returnKeyType="search"
                    autoFocus={autoFocus}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                />
                {value.length > 0 ? clearBtn : searchIcon}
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
        shadowColor: '#00537D',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.12,
        shadowRadius: 4,
        elevation: 2,
    },
    /** Bar shape — same as pill, only border color differs */
    inputWrapperBar: {
        backgroundColor: '#FFFFFF',
        borderRadius: 32,
        borderWidth: 1,
        borderColor: '#F0F0F0',
        paddingHorizontal: 16,
        paddingVertical: 12,
        height: 48,
        shadowColor: '#00537D',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.12,
        shadowRadius: 4,
        elevation: 2,
    },
    textInput: {
        flex: 1,
        fontSize: 12,
        color: '#27272A',
        padding: 0,
        lineHeight: 16,
        fontWeight: '400',
    },
});
