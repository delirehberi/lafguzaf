/**
 * App.tsx
 * Main application entry point
 * Initializes auth state, relay connections, theme, and navigation
 */

import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from './src/theme/ThemeProvider';
import { AppNavigator } from './src/navigation/AppNavigator';
import { useAuthStore } from './src/features/auth/store/authStore';
import RelayManager from './src/core/nostr/RelayManager';
import './src/i18n';

export default function App() {
    const { initialize } = useAuthStore();

    useEffect(() => {
        // Initialize authentication state on app start
        initialize();

        // Initialize relay connections with default relays
        RelayManager.getInstance().initialize();
    }, [initialize]);

    return (
        <SafeAreaProvider>
            <ThemeProvider>
                <StatusBar style="auto" />
                <AppNavigator />
            </ThemeProvider>
        </SafeAreaProvider>
    );
}
