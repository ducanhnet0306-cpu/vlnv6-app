import { View, Text, StyleSheet } from 'react-native'
import React from 'react'

interface LabelProps {
    icon: string;
    title: string;
    backgroundColor: string;
}

const Label = (props: LabelProps) => {
    return (
        <View style={[styles.labelContainer, { backgroundColor: props.backgroundColor }]}>
            <Text>{props.title}</Text>
        </View>
    )
}

export default Label

const styles = StyleSheet.create({
    labelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 20,
        paddingHorizontal: 10,
    }
})