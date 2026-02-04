import { View, Text, StyleSheet } from 'react-native'
import React from 'react'

interface LableProps {
    icon: string;
    title: string;
    backgroundColor: string;
}

const Lable = (props: LableProps) => {
    return (
        <View style={[styles.lableContainer, { backgroundColor: props.backgroundColor }]}>
            <Text>{props.title}</Text>
        </View>
    )
}

export default Lable

const styles = StyleSheet.create({
    lableContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 20,
        paddingHorizontal: 10,
    }
})