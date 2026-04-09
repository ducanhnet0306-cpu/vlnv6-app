import React from 'react';
import { View, Text, StyleSheet, ViewProps } from 'react-native';

type Props = ViewProps & {
    title?: string;
    children?: React.ReactNode;
};

const styles = StyleSheet.create({
    container: {
        gap: 10,
    },
    title: {
        fontSize: 14,
        fontWeight: '700',
        color: '#212325',
        lineHeight: 20,
    },
    content: {},
});

export const FilterSection: React.FC<Props> = ({ title, children, style, ...rest }) => {
    return (
        <View style={[styles.container, style]} {...rest}>
            {title ? <Text style={styles.title}>{title}</Text> : null}
            <View style={styles.content}>{children}</View>
        </View>
    );
};

export default FilterSection;
