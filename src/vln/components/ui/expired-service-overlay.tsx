import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Icon } from "./icon";

export const ExpiredServiceOverlay = () => {
    return (
        <View style={styles.overlay}>
            <Icon name="Clock" size={16} color="#FFFFFF" />
            <Text style={styles.text}>Tin hết hạn</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    overlay: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        borderRadius: 4,
        alignItems: "center",
        justifyContent: "center",
        zIndex: 2,
    },
    text: {
        fontSize: 11,
        color: "#fff",
        textAlign: "center",
        lineHeight: 16,
        marginTop: 0,
    },
});