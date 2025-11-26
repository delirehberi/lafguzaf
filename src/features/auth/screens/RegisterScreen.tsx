/**
 * Register Screen
 * Allows users to generate a new Nostr keypair and register
 * Redirects to profile edit as onboarding after registration
 */

import React, { useState } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    Alert,
    Clipboard,
} from 'react-native';
import { Button, Text, Card, Divider } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '@theme/ThemeProvider';
import { useAuthStore } from '../store/authStore';
import { generateKeyPair, KeyPair } from '@core/nostr/KeyManager';

export const RegisterScreen: React.FC = () => {
    const { t } = useTranslation();
    const navigation = useNavigation();
    const { theme } = useTheme();
    const { login } = useAuthStore();

    const [keyPair, setKeyPair] = useState<KeyPair | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    /**
     * Generate new keypair
     */
    const handleGenerateKey = () => {
        try {
            const newKeyPair = generateKeyPair();
            setKeyPair(newKeyPair);

            Alert.alert(
                t('auth.key_generated'),
                t('auth.save_your_key'),
                [{ text: t('common.done') }]
            );
        } catch (error) {
            console.error('Key generation error:', error);
            Alert.alert(t('common.error'), t('errors.unknown_error'));
        }
    };

    /**
     * Copy key to clipboard
     */
    const handleCopyKey = (key: string, keyType: string) => {
        Clipboard.setString(key);
        Alert.alert(t('common.success'), `${keyType} ${t('auth.key_copied')}`);
    };

    /**
     * Complete registration and redirect to profile edit
     */
    const handleCompleteRegistration = async () => {
        if (!keyPair) return;

        setIsLoading(true);

        try {
            // Login with generated keypair
            await login(keyPair);

            // Navigation to profile edit will happen via navigation setup
            // The app will detect this is a new account and redirect to onboarding
        } catch (error) {
            console.error('Registration error:', error);
            Alert.alert(t('common.error'), t('errors.unknown_error'));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: theme.colors.background }]}
            contentContainerStyle={styles.scrollContent}
        >
            <View style={styles.content}>
                {/* Header */}
                <Text
                    variant="headlineMedium"
                    style={[styles.title, { color: theme.colors.text }]}
                >
                    {t('auth.create_account')}
                </Text>

                {!keyPair ? (
                    /* Generate Key Section */
                    <View style={styles.generateSection}>
                        <Text
                            variant="bodyLarge"
                            style={[styles.description, { color: theme.colors.textSecondary }]}
                        >
                            {t('auth.key_warning')}
                        </Text>

                        <Button
                            mode="contained"
                            onPress={handleGenerateKey}
                            icon="key-plus"
                            style={styles.generateButton}
                        >
                            {t('auth.generate_new_key')}
                        </Button>
                    </View>
                ) : (
                    /* Display Generated Keys */
                    <View style={styles.keysSection}>
                        <Card style={[styles.card, { backgroundColor: theme.colors.card }]}>
                            <Card.Content>
                                <Text
                                    variant="titleMedium"
                                    style={[styles.keyLabel, { color: theme.colors.text }]}
                                >
                                    {t('auth.private_key')}
                                </Text>
                                <Text
                                    variant="bodyMedium"
                                    style={[styles.keyText, { color: theme.colors.textSecondary }]}
                                    selectable
                                >
                                    {keyPair.nsec}
                                </Text>
                                <Button
                                    mode="outlined"
                                    onPress={() => handleCopyKey(keyPair.nsec, 'nsec')}
                                    icon="content-copy"
                                    style={styles.copyButton}
                                    compact
                                >
                                    {t('auth.copy_key')}
                                </Button>
                            </Card.Content>
                        </Card>

                        <Divider style={styles.divider} />

                        <Card style={[styles.card, { backgroundColor: theme.colors.card }]}>
                            <Card.Content>
                                <Text
                                    variant="titleMedium"
                                    style={[styles.keyLabel, { color: theme.colors.text }]}
                                >
                                    {t('profile.public_key')}
                                </Text>
                                <Text
                                    variant="bodyMedium"
                                    style={[styles.keyText, { color: theme.colors.textSecondary }]}
                                    selectable
                                >
                                    {keyPair.npub}
                                </Text>
                                <Button
                                    mode="outlined"
                                    onPress={() => handleCopyKey(keyPair.npub, 'npub')}
                                    icon="content-copy"
                                    style={styles.copyButton}
                                    compact
                                >
                                    {t('auth.copy_key')}
                                </Button>
                            </Card.Content>
                        </Card>

                        {/* Warning */}
                        <Card
                            style={[
                                styles.warningCard,
                                { backgroundColor: theme.colors.error + '20' },
                            ]}
                        >
                            <Card.Content>
                                <Text
                                    variant="bodyMedium"
                                    style={[styles.warningText, { color: theme.colors.error }]}
                                >
                                    ⚠️ {t('auth.key_warning')}
                                </Text>
                            </Card.Content>
                        </Card>

                        {/* Complete Registration Button */}
                        <Button
                            mode="contained"
                            onPress={handleCompleteRegistration}
                            loading={isLoading}
                            disabled={isLoading}
                            style={styles.continueButton}
                        >
                            {t('common.next')}
                        </Button>
                    </View>
                )}

                {/* Back to Login */}
                <Button
                    mode="text"
                    onPress={() => navigation.goBack()}
                    style={styles.backButton}
                >
                    {t('auth.login')}
                </Button>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        paddingVertical: 32,
    },
    title: {
        textAlign: 'center',
        marginBottom: 24,
        fontWeight: 'bold',
    },
    generateSection: {
        flex: 1,
        justifyContent: 'center',
    },
    description: {
        textAlign: 'center',
        marginBottom: 32,
        lineHeight: 24,
    },
    generateButton: {
        paddingVertical: 6,
    },
    keysSection: {
        flex: 1,
    },
    card: {
        marginBottom: 16,
        elevation: 2,
    },
    keyLabel: {
        marginBottom: 8,
        fontWeight: '600',
    },
    keyText: {
        fontFamily: 'monospace',
        marginBottom: 12,
    },
    copyButton: {
        marginTop: 8,
    },
    divider: {
        marginVertical: 8,
    },
    warningCard: {
        marginTop: 8,
        marginBottom: 24,
    },
    warningText: {
        fontWeight: '600',
        textAlign: 'center',
    },
    continueButton: {
        paddingVertical: 6,
        marginTop: 16,
    },
    backButton: {
        marginTop: 16,
    },
});
