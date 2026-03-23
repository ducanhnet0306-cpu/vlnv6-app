import React from 'react';
import { View, Image, StyleSheet } from 'react-native';

const logo = require('@/assets/images/moi.png');

export function CustomSplashScreen() {
    return (
        <View style={styles.container}>
            <Image source={logo} style={styles.logo} resizeMode="contain"/>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000000',
        alignItems: 'center',
        justifyContent: 'center',
    },
    logo: {
        backgroundColor: '#000000',
        width: '65%',
        maxWidth: 360,
        height: 90,
    },
});
