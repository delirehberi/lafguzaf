/**
 * Settings Screen
 * Main settings menu with appearance, language, relays, and account options
 */

import React, { useState } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    Alert,
    Platform,
} from 'react-native';
import { List, Divider, Switch, RadioButton, Text } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '@theme/ThemeProvider';
import { useAuthStore } from '@features/auth/store/authStore';
import { changeLanguage, getCurrentLanguage } from '@i18n';
import { ThemeMode, Language } from '@types/app';

export const SettingsScreen: React.FC = () => {
    const { t } = useTranslation();
    const navigation = useNavigation();
    const { theme, themeMode, setThemeMode, isDark } = useTheme();
    const { logout } = useAuthStore();

    const [currentLanguage, setCurrentLanguage] = useState<Language>(
        getCurrentLanguage() as Language
    );

    /**
     * Handle theme change
     */
    const handleThemeChange = (mode: ThemeMode) => {
        setThemeMode(mode);
    };

    /**
     * Handle language change
     */
    const handleLanguageChange = async (lang: Language) => {
        await changeLanguage(lang);
        setCurrentLanguage(lang);
    };

    /**
     * Handle logout
     */
    /**
     * Handle logout
     */
    const handleLogout = () => {
        if (Platform.OS === 'web') {
            // @ts-ignore
            if (window.confirm(t('auth.logout_confirm'))) {
                logout();
            }
        } else {
            Alert.alert(
                t('auth.logout_confirm'),
                t('auth.logout_warning'),
                [
                    {
                        text: t('common.cancel'),
                        style: 'cancel',
                    },
                    {
                        text: t('auth.logout'),
                        style: 'destructive',
                        onPress: async () => {
                            await logout();
                        },
                    },
                ]
            );
        }
    };

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: theme.colors.background }]}
        >
            {/* Appearance Section */}
            <List.Section>
                <List.Subheader>{t('settings.appearance')}</List.Subheader>

                <List.Item
                    title={t('settings.theme')}
                    description={t(`settings.theme_${themeMode}`)}
                    left={(props) => <List.Icon {...props} icon="palette" />}
                    onPress={() => {
                        Alert.alert(
                            t('settings.theme'),
                            undefined,
                            [
                                {
                                    text: t('settings.theme_light'),
                                    onPress: () => handleThemeChange('light'),
                                },
                                {
                                    text: t('settings.theme_dark'),
                                    onPress: () => handleThemeChange('dark'),
                                },
                                {
                                    text: t('settings.theme_auto'),
                                    onPress: () => handleThemeChange('auto'),
                                },
                                {
                                    text: t('common.cancel'),
                                    style: 'cancel',
                                },
                            ]
                        );
                    }}
                />

                <List.Item
                    title={t('settings.language')}
                    description={t(`settings.language_${currentLanguage}`)}
                    left={(props) => <List.Icon {...props} icon="translate" />}
                    onPress={() => {
                        Alert.alert(
                            t('settings.language'),
                            undefined,
                            [
                                {
                                    text: t('settings.language_tr'),
                                    onPress: () => handleLanguageChange('tr'),
                                },
                                {
                                    text: t('settings.language_en'),
                                    onPress: () => handleLanguageChange('en'),
                                },
                                {
                                    text: t('common.cancel'),
                                    style: 'cancel',
                                },
                            ]
                        );
                    }}
                />
            </List.Section>

            <Divider />

            {/* Nostr Section */}
            <List.Section>
                <List.Subheader>{t('settings.relays')}</List.Subheader>

                <List.Item
                    title={t('settings.manage_relays')}
                    description={t('settings.relays')}
                    left={(props) => <List.Icon {...props} icon="server-network" />}
                    right={(props) => <List.Icon {...props} icon="chevron-right" />}
                    onPress={() => navigation.navigate('RelaySettings' as never)}
                />
            </List.Section>

            <Divider />

            {/* Account Section */}
            <List.Section>
                <List.Subheader>{t('settings.account')}</List.Subheader>

                <List.Item
                    title={t('settings.export_key')}
                    description={t('settings.export_warning')}
                    left={(props) => <List.Icon {...props} icon="key-variant" />}
                    right={(props) => <List.Icon {...props} icon="chevron-right" />}
                    onPress={() => {
                        // Navigate to export key screen (would need to create this)
                        Alert.alert(
                            t('settings.export_key'),
                            'This feature will be implemented in ExportKeyScreen.tsx'
                        );
                    }}
                />

                <List.Item
                    title={t('auth.logout')}
                    titleStyle={{ color: theme.colors.error }}
                    left={(props) => <List.Icon {...props} icon="logout" color={theme.colors.error} />}
                    onPress={handleLogout}
                />
            </List.Section>

            {/* App Info */}
            <View style={styles.appInfo}>
                <Text
                    variant="bodySmall"
                    style={[styles.appVersion, { color: theme.colors.textTertiary }]}
                >
                    {t('common.app_name')} v1.0.0
                </Text>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    appInfo: {
        padding: 24,
        alignItems: 'center',
    },
    appVersion: {
        textAlign: 'center',
    },
});
