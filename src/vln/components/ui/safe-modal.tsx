import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { SafeAreaView, useSafeAreaInsets, Edge } from 'react-native-safe-area-context';

export type SafeModalProps = {
    children: React.ReactNode;
    header?: React.ReactNode;
    footer?: React.ReactNode;
    backgroundColor?: string;
    edges?: Edge[];
    contentStyle?: ViewStyle;
    footerStyle?: ViewStyle;
};

export function SafeModal({
    children,
    header,
    footer,
    backgroundColor = '#ffffff',
    edges = ['top', 'bottom'],
    contentStyle,
    footerStyle,
}: SafeModalProps) {
    const insets = useSafeAreaInsets();
    const contentPaddingBottom = footer ? 0 : Math.max(insets.bottom, 12);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor }]} edges={edges}>
            {header ? (
                <View style={[styles.header, { paddingTop: Math.min(insets.top, 12) }]}>{header}</View>
            ) : null}
            <View style={[styles.content, { paddingBottom: contentPaddingBottom }, contentStyle]}>{children}</View>
            {footer ? (
                <View
                    style={[
                        styles.footer,
                        { paddingBottom: Math.max(insets.bottom, 12) },
                        footerStyle,
                    ]}
                >
                    {footer}
                </View>
            ) : null}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        overflow: 'hidden',
    },
    header: {
        paddingHorizontal: 16,
    },
    content: {
        flex: 1,
    },
    footer: {
        paddingHorizontal: 16,
    },
});
