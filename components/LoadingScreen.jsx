import React, {useState, useEffect} from 'react';
import { View, Image, StyleSheet, Animated, ActivityIndicator } from 'react-native';

const LoadingScreen = ({ item }) => {
    return (
        <View style={styles.container}>
            <ActivityIndicator size="large" color="#fff" />
        </View>
    )
};


const styles = StyleSheet.create({
    container:{
        backgroundColor: '#6AA150',
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    image:{
        width: 100,
        height: 100,
        borderRadius: 50,
    }
});

export default LoadingScreen;