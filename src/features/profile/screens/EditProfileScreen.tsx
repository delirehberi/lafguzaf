/**
 * Edit Profile Screen
 * Allows users to update their profile metadata
 * Used both in settings and as onboarding after registration
 */

import React, { useState, useEffect } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Alert,
} from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '@theme/ThemeProvider';
import { useAuthStore } from '@features/auth/store/authStore';
import { useProfileStore } from '../store/profileStore';
import { getCredentials } from '@core/storage/SecureStorage';
import { publishProfile } from '@core/nostr/EventPublisher';
import { fetchUserProfile } from '@core/nostr/EventFetcher';
import { UserProfile } from '@types/user';

export const EditProfileScreen: React.FC = () => {
    const { t } = useTranslation();
    const navigation = useNavigation();
    const { theme } = useTheme();
    const { publicKey } = useAuthStore();
    const { currentProfile, setCurrentProfile } = useProfileStore();

    const [name, setName] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [about, setAbout] = useState('');
    const [picture, setPicture] = useState('');
    const [banner, setBanner] = useState('');
    const [website, setWebsite] = useState('');
    const [nip05, setNip05] = useState('');
    const [lud16, setLud16] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    /**
     * Load existing profile
     */
    useEffect(() => {
        const loadProfile = async () => {
            if (!publicKey) return;

            setIsLoading(true);

            try {
                const profile = await fetchUserProfile(publicKey);

                if (profile) {
                    setName(profile.name || '');
                    setDisplayName(profile.display_name || '');
                    setAbout(profile.about || '');
                    setPicture(profile.picture || '');
                    setBanner(profile.banner || '');
                    setWebsite(profile.website || '');
                    setNip05(profile.nip05 || '');
                    setLud16(profile.lud16 || '');
                }
            } catch (error) {
                console.error('Failed to load profile:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadProfile();
    }, [publicKey]);

    /**
     * Save profile
     */
    const handleSave = async () => {
        setIsSaving(true);

        try {
            // Get credentials
            const credentials = await getCredentials();
            if (!credentials.privateKey || !credentials.publicKey) {
                throw new Error('No credentials found');
            }

            // Prepare profile data
            const profileData: Partial<UserProfile> = {
                name,
                display_name: displayName,
                about,
                picture,
                banner,
                website,
                nip05,
                lud16,
            };

            // Publish profile
            await publishProfile(
                profileData,
                credentials.privateKey,
                credentials.publicKey
            );

            // Update local state
            setCurrentProfile({
                pubkey: credentials.publicKey,
                ...profileData,
                followersCount: 0,
                followingCount: 0,
                postsCount: 0,
            });

            Alert.alert(t('common.success'), t('profile.profile_updated'));
            navigation.goBack();
        } catch (error) {
            console.error('Save profile error:', error);
            Alert.alert(t('common.error'), t('profile.profile_update_failed'));
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: theme.colors.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.content}>
                    <Text
                        variant="headlineSmall"
                        style={[styles.title, { color: theme.colors.text }]}
                    >
                        {t('profile.edit_profile')}
                    </Text>

                    {/* Name */}
                    <TextInput
                        label={t('profile.name')}
                        value={name}
                        onChangeText={setName}
                        mode="outlined"
                        style={styles.input}
                        placeholder={t('profile.enter_name')}
                    />

                    {/* Display Name */}
                    <TextInput
                        label={t('profile.display_name')}
                        value={displayName}
                        onChangeText={setDisplayName}
                        mode="outlined"
                        style={styles.input}
                    />

                    {/* About */}
                    <TextInput
                        label={t('profile.about')}
                        value={about}
                        onChangeText={setAbout}
                        mode="outlined"
                        multiline
                        numberOfLines={4}
                        style={styles.input}
                        placeholder={t('profile.enter_about')}
                    />

                    {/* Picture URL */}
                    <TextInput
                        label={t('profile.picture')}
                        value={picture}
                        onChangeText={setPicture}
                        mode="outlined"
                        style={styles.input}
                        placeholder={t('profile.profile_picture_url')}
                        autoCapitalize="none"
                    />

                    {/* Banner URL */}
                    <TextInput
                        label={t('profile.banner')}
                        value={banner}
                        onChangeText={setBanner}
                        mode="outlined"
                        style={styles.input}
                        placeholder={t('profile.banner_url')}
                        autoCapitalize="none"
                    />

                    {/* Website */}
                    <TextInput
                        label={t('profile.website')}
                        value={website}
                        onChangeText={setWebsite}
                        mode="outlined"
                        style={styles.input}
                        autoCapitalize="none"
                        keyboardType="url"
                    />

                    {/* NIP-05 */}
                    <TextInput
                        label={t('profile.nip05')}
                        value={nip05}
                        onChangeText={setNip05}
                        mode="outlined"
                        style={styles.input}
                        autoCapitalize="none"
                    />

                    {/* Lightning Address */}
                    <TextInput
                        label={t('profile.lightning_address')}
                        value={lud16}
                        onChangeText={setLud16}
                        mode="outlined"
                        style={styles.input}
                        autoCapitalize="none"
                    />

                    {/* Save Button */}
                    <Button
                        mode="contained"
                        onPress={handleSave}
                        loading={isSaving}
                        disabled={isSaving || isLoading}
                        icon="content-save"
                        style={styles.saveButton}
                    >
                        {t('profile.save_profile')}
                    </Button>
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
    },
    content: {
        flex: 1,
        padding: 16,
    },
    title: {
        marginBottom: 24,
        fontWeight: 'bold',
    },
    input: {
        marginBottom: 16,
    },
    saveButton: {
        marginTop: 8,
        paddingVertical: 6,
    },
});
