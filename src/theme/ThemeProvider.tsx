/**
 * Theme Provider
 * Provides theme context to the entire app
 * Handles theme switching between light and dark modes
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { Provider as PaperProvider, MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import { lightColors, darkColors, Colors } from './colors';
import { spacing, borderRadius } from './spacing';
import { fontSizes, fontWeights } from './typography';
import { ThemeMode } from '@types/app';
import { getSecure, saveSecure, StorageKeys } from '@core/storage/SecureStorage';

/**
 * Theme structure
 */
export interface Theme {
    colors: Colors;
    spacing: typeof spacing;
    borderRadius: typeof borderRadius;
    fontSizes: typeof fontSizes;
    fontWeights: typeof fontWeights;
    isDark: boolean;
}

/**
 * Theme context
 */
interface ThemeContextType {
    theme: Theme;
    themeMode: ThemeMode;
    setThemeMode: (mode: ThemeMode) => void;
    isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

/**
 * Theme Provider Component
 */
export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const systemColorScheme = useColorScheme();
    const [themeMode, setThemeModeState] = useState<ThemeMode>('auto');

    // Determine if dark mode is active
    const isDark =
        themeMode === 'dark' ||
        (themeMode === 'auto' && systemColorScheme === 'dark');

    // Build theme object
    const theme: Theme = {
        colors: isDark ? darkColors : lightColors,
        spacing,
        borderRadius,
        fontSizes,
        fontWeights,
        isDark,
    };

    // Load saved theme preference
    useEffect(() => {
        const loadTheme = async () => {
            const savedTheme = await getSecure(StorageKeys.THEME);
            if (savedTheme) {
                setThemeModeState(savedTheme as ThemeMode);
            }
        };
        loadTheme();
    }, []);

    // Set theme mode and persist
    const setThemeMode = async (mode: ThemeMode) => {
        setThemeModeState(mode);
        await saveSecure(StorageKeys.THEME, mode);
    };

    // React Native Paper theme
    const paperTheme = isDark
        ? { ...MD3DarkTheme, colors: { ...MD3DarkTheme.colors, primary: darkColors.primary } }
        : { ...MD3LightTheme, colors: { ...MD3LightTheme.colors, primary: lightColors.primary } };

    return (
        <ThemeContext.Provider value={{ theme, themeMode, setThemeMode, isDark }}>
            <PaperProvider theme={paperTheme}>
                {children}
            </PaperProvider>
        </ThemeContext.Provider>
    );
};

/**
 * Hook to use theme
 */
export const useTheme = (): ThemeContextType => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within ThemeProvider');
    }
    return context;
};
