/**
 * App Navigator
 * Main navigation container that switches between auth flow and main app
 * based on authentication state
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAuthStore } from '@features/auth/store/authStore';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useTheme } from '@theme/ThemeProvider';

export const AppNavigator: React.FC = () => {
    const { isAuthenticated, isLoading } = useAuthStore();
    const { theme } = useTheme();

    // Show loading screen while checking auth state
    if (isLoading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    return (
        <NavigationContainer>
            {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
        </NavigationContainer>
    );
};

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
