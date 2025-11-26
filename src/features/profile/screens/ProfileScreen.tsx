/**
 * Profile Screen
 * Displays user profile with posts, followers, and following counts
 * Shows own profile by default, with option to edit
 */

import React, { useEffect, useState } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    Image,
    ActivityIndicator,
    FlatList,
} from 'react-native';
import { Button, Text, Divider, Avatar } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '@theme/ThemeProvider';
import { useAuthStore } from '@features/auth/store/authStore';
import { useProfileStore } from '../store/profileStore';
import { fetchUserProfile, fetchUserPosts } from '@core/nostr/EventFetcher';
import { formatNumberShort } from '@utils/formatters';
import { PostItem } from '../components/PostItem';
import { NostrEvent } from '@core/nostr/NostrEvent';

export const ProfileScreen: React.FC = () => {
    const { t } = useTranslation();
    const navigation = useNavigation();
    const { theme } = useTheme();
    const { publicKey } = useAuthStore();
    const { currentProfile, setCurrentProfile } = useProfileStore();

    const [isLoading, setIsLoading] = useState(true);
    const [postsCount, setPostsCount] = useState(0);
    const [posts, setPosts] = useState<NostrEvent[]>([]);

    /**
     * Load profile data
     */
    useEffect(() => {
        const loadProfile = async () => {
            if (!publicKey) {
                console.log('[ProfileScreen] No public key available');
                return;
            }

            console.log('[ProfileScreen] Loading profile for:', publicKey);
            setIsLoading(true);

            try {
                // Fetch profile metadata
                console.log('[ProfileScreen] Fetching user profile...');
                const profile = await fetchUserProfile(publicKey);
                console.log('[ProfileScreen] Profile fetched:', profile);

                // Fetch user posts to count
                console.log('[ProfileScreen] Fetching user posts...');
                const posts = await fetchUserPosts(publicKey, 100);
                console.log('[ProfileScreen] Posts fetched:', posts.length, 'posts');
                setPostsCount(posts.length);
                setPosts(posts);

                if (profile) {
                    setCurrentProfile({
                        ...profile,
                        followersCount: 0, // Would need to implement followers counting
                        followingCount: 0, // Would need to fetch contact list
                        postsCount: posts.length,
                    });
                } else {
                    console.log('[ProfileScreen] No profile metadata found');
                }
            } catch (error) {
                console.error('[ProfileScreen] Failed to load profile:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadProfile();
    }, [publicKey]);

    if (isLoading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    const profile = currentProfile;

    return (
        <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <>
                {profile?.banner && (
                    <Image source={{ uri: profile.banner }} style={styles.banner} resizeMode="cover" />
                )}
                <View style={styles.content}>
                    <>
                        <View style={styles.avatarContainer}>
                            {profile?.picture ? (
                                <Avatar.Image size={100} source={{ uri: profile.picture }} style={[styles.avatar, { backgroundColor: theme.colors.surface }]} />
                            ) : (
                                <Avatar.Icon size={100} icon="account" style={[styles.avatar, { backgroundColor: theme.colors.primary }]} />
                            )}
                        </View>
                        <Button mode="outlined" onPress={() => navigation.navigate('EditProfile' as never)} icon="pencil" style={styles.editButton}>
                            {t('profile.edit_profile')}
                        </Button>
                        <Text variant="headlineMedium" style={[styles.name, { color: theme.colors.text }]}>
                            {profile?.display_name || profile?.name || t('profile.title')}
                        </Text>
                        {profile?.name && profile?.display_name && (
                            <Text variant="bodyLarge" style={[styles.username, { color: theme.colors.textSecondary }]}>
                                @{profile.name}
                            </Text>
                        )}
                        {profile?.about && (
                            <Text variant="bodyMedium" style={[styles.about, { color: theme.colors.text }]}>
                                {profile.about}
                            </Text>
                        )}
                        {profile?.website && (
                            <Text variant="bodySmall" style={[styles.website, { color: theme.colors.link }]}>
                                🌐 {profile.website}
                            </Text>
                        )}
                        {profile?.nip05 && (
                            <Text variant="bodySmall" style={[styles.nip05, { color: theme.colors.success }]}>
                                ✓ {profile.nip05}
                            </Text>
                        )}
                        <Divider style={styles.divider} />
                        <View style={styles.stats}>
                            <>
                                <View style={styles.statItem}>
                                    <Text variant="titleLarge" style={[styles.statNumber, { color: theme.colors.text }]}>
                                        {formatNumberShort(postsCount)}
                                    </Text>
                                    <Text variant="bodyMedium" style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                                        {t('profile.posts')}
                                    </Text>
                                </View>
                                <View style={styles.statItem}>
                                    <Text variant="titleLarge" style={[styles.statNumber, { color: theme.colors.text }]}>
                                        {formatNumberShort(profile?.followersCount || 0)}
                                    </Text>
                                    <Text variant="bodyMedium" style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                                        {t('profile.followers')}
                                    </Text>
                                </View>
                                <View style={styles.statItem}>
                                    <Text variant="titleLarge" style={[styles.statNumber, { color: theme.colors.text }]}>
                                        {formatNumberShort(profile?.followingCount || 0)}
                                    </Text>
                                    <Text variant="bodyMedium" style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                                        {t('profile.following')}
                                    </Text>
                                </View>
                            </>
                        </View>
                        <Divider style={styles.divider} />
                        <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.text }]}>
                            {t('profile.posts')}
                        </Text>
                        <FlatList
                            data={posts}
                            keyExtractor={(item) => item.id}
                            renderItem={({ item }) => <PostItem post={item} user={profile} />}
                        />
                        {postsCount === 0 && (
                            <Text variant="bodyMedium" style={[styles.noPosts, { color: theme.colors.textSecondary }]}>
                                {t('profile.no_posts')}
                            </Text>
                        )}
                    </>
                </View>
            </>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    banner: {
        width: '100%',
        height: 150,
    },
    content: {
        padding: 16,
    },
    avatarContainer: {
        marginTop: -50,
        marginBottom: 16,
    },
    avatar: {
        borderWidth: 4,
        borderColor: 'white',
    },
    editButton: {
        alignSelf: 'flex-end',
        marginBottom: 16,
    },
    name: {
        fontWeight: 'bold',
        marginBottom: 4,
    },
    username: {
        marginBottom: 12,
    },
    about: {
        marginBottom: 12,
        lineHeight: 22,
    },
    website: {
        marginBottom: 4,
    },
    nip05: {
        marginBottom: 8,
    },
    divider: {
        marginVertical: 16,
    },
    stats: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: 8,
    },
    statItem: {
        alignItems: 'center',
    },
    statNumber: {
        fontWeight: 'bold',
    },
    statLabel: {
        marginTop: 4,
    },
    sectionTitle: {
        fontWeight: 'bold',
        marginBottom: 12,
    },
    noPosts: {
        textAlign: 'center',
        paddingVertical: 32,
    },
});
