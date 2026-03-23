import React from 'react';
import { View, Image, StyleSheet } from 'react-native';

const logo = require('@/assets/images/logo-tagline.png');

export function CustomSplashScreen() {
    return (
        <View style={styles.container}>
            <Image source={logo} style={styles.logo} resizeMode="contain" />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    logo: {
        width: '60%',
        maxWidth: 300,
        height: undefined,
        aspectRatio: 1,
    },
});
