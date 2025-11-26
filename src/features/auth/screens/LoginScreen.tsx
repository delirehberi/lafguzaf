/**
 * Login Screen
 * Allows users to login with their nsec private key
 */

import React, { useState } from 'react';
import {
    View,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
} from 'react-native';
import { TextInput, Button, Text, HelperText } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '@theme/ThemeProvider';
import { useAuthStore } from '../store/authStore';
import {
    validatePrivateKey,
    getKeyPairFromPrivate,
} from '@core/nostr/KeyManager';

export const LoginScreen: React.FC = () => {
    const { t } = useTranslation();
    const navigation = useNavigation();
    const { theme } = useTheme();
    const { login } = useAuthStore();

    const [privateKey, setPrivateKey] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    /**
     * Handle login
     */
    const handleLogin = async () => {
        // Validate input
        if (!privateKey.trim()) {
            setError(t('auth.enter_private_key'));
            return;
        }

        if (!validatePrivateKey(privateKey.trim())) {
            setError(t('auth.invalid_key'));
            return;
        }

        setIsLoading(true);
        setError('');

        try {
            // Get keypair from private key
            const keyPair = getKeyPairFromPrivate(privateKey.trim());

            // Login
            await login(keyPair);

            // Success - navigation will happen automatically via auth state
        } catch (err) {
            console.error('Login error:', err);
            setError(t('auth.login_failed'));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: theme.colors.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.content}>
                    {/* App Title */}
                    <Text
                        variant="displayMedium"
                        style={[styles.title, { color: theme.colors.primary }]}
                    >
                        {t('common.app_name')}
                    </Text>

                    <Text
                        variant="titleMedium"
                        style={[styles.subtitle, { color: theme.colors.textSecondary }]}
                    >
                        {t('auth.login_with_key')}
                    </Text>

                    {/* Private Key Input */}
                    <View style={styles.formContainer}>
                        <TextInput
                            label={t('auth.private_key')}
                            value={privateKey}
                            onChangeText={setPrivateKey}
                            mode="outlined"
                            autoCapitalize="none"
                            autoCorrect={false}
                            secureTextEntry
                            error={!!error}
                            style={styles.input}
                        />
                        {error ? (
                            <HelperText type="error" visible={!!error}>
                                {error}
                            </HelperText>
                        ) : null}

                        <Button
                            mode="contained"
                            onPress={handleLogin}
                            loading={isLoading}
                            disabled={isLoading}
                            style={styles.button}
                        >
                            {t('auth.login')}
                        </Button>
                    </View>

                    {/* Register Link */}
                    <View style={styles.registerContainer}>
                        <Text style={{ color: theme.colors.textSecondary }}>
                            {t('auth.create_account')}{' '}
                        </Text>
                        <Button
                            mode="text"
                            onPress={() => navigation.navigate('Register' as never)}
                            compact
                        >
                            {t('auth.register')}
                        </Button>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 24,
        paddingVertical: 32,
    },
    title: {
        textAlign: 'center',
        marginBottom: 8,
        fontWeight: 'bold',
    },
    subtitle: {
        textAlign: 'center',
        marginBottom: 40,
    },
    formContainer: {
        marginBottom: 24,
    },
    input: {
        marginBottom: 8,
    },
    button: {
        marginTop: 16,
        paddingVertical: 6,
    },
    registerContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
