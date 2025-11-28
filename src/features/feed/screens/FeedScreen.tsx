/**
 * Feed Screen
 * Main timeline feed showing posts from followed users
 * Features infinite scroll, pull to refresh, and real-time updates
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    RefreshControl,
    ActivityIndicator,
} from 'react-native';
import { FAB, Text } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '@theme/ThemeProvider';
import { useFeedStore } from '../store/feedStore';
import { useAuthStore } from '@features/auth/store/authStore';
import { useProfileStore } from '@features/profile/store/profileStore';
import { fetchTimeline, fetchContactList, fetchUserProfiles } from '@core/nostr/EventFetcher';
import { NostrEvent } from '../../../types/nostr';
import { Post } from '../../../types/app';
import { PostItem } from '@/features/profile/components/PostItem';
import { nip19 } from 'nostr-tools';
import { isReply } from '@utils/eventHelpers';

export const FeedScreen: React.FC = () => {
    const { t } = useTranslation();
    const navigation = useNavigation();
    const { theme } = useTheme();
    const { publicKey } = useAuthStore();
    const {
        posts,
        isLoading,
        isRefreshing,
        hasMore,
        setPosts,
        addPosts,
        setLoading,
        setRefreshing,
        setHasMore,
    } = useFeedStore();
    const { profiles, setProfile, getProfile } = useProfileStore();

    const [following, setFollowing] = useState<string[]>([]);
    const [isContactsLoaded, setIsContactsLoaded] = useState(false);

    // Curated list of users for global feed
    const CURATED_GLOBAL_FEED = [
        'npub1gmeu0wenescpjpymwmwgnkaedc6vy3aamf5tdtvxxf5z0yll3gdqatwl3v',
        'npub1rkgw6yrkmnpvy499zvpflhd8shc9999uz7up8krmwnw8z5x6505qstz7ey',
        'npub1j8uy8xqgw57s2d80an48f2xx0pgp49vsy74mukrf8rjshfyq9teqxll8ks',
    ];

    /**
     * Load contact list (following)
     */
    const loadContacts = useCallback(async () => {
        if (!publicKey) {
            console.log('FeedScreen: No public key, skipping loadContacts');
            setIsContactsLoaded(true); // Treat as loaded even if no key
            return;
        }

        console.log('FeedScreen: Loading contacts for', publicKey);
        try {
            const contacts = await fetchContactList(publicKey);
            console.log('FeedScreen: Fetched contacts:', contacts.length);
            setFollowing(contacts);
        } catch (error) {
            console.error('FeedScreen: Failed to load contacts:', error);
        } finally {
            setIsContactsLoaded(true);
        }
    }, [publicKey]);

    /**
     * Load profiles for posts
     */
    const loadProfilesForPosts = async (events: NostrEvent[]) => {
        const pubkeysToFetch = new Set<string>();

        events.forEach(event => {
            if (!getProfile(event.pubkey)) {
                pubkeysToFetch.add(event.pubkey);
            }
        });

        console.log('FeedScreen: Profiles to fetch:', pubkeysToFetch.size);

        if (pubkeysToFetch.size > 0) {
            try {
                const fetchedProfiles = await fetchUserProfiles(Array.from(pubkeysToFetch));
                console.log('FeedScreen: Fetched profiles:', fetchedProfiles.size);
                fetchedProfiles.forEach((profile, pubkey) => {
                    // Convert UserProfile to UserProfileWithStats (basic conversion)
                    setProfile(pubkey, {
                        ...profile,
                        followersCount: 0,
                        followingCount: 0,
                        postsCount: 0
                    });
                });
            } catch (error) {
                console.error('FeedScreen: Failed to fetch profiles:', error);
            }
        }
    };

    /**
     * Load timeline
     */
    const loadTimeline = useCallback(async (refresh: boolean = false) => {
        if (!isContactsLoaded) {
            console.log('FeedScreen: Contacts not loaded yet, skipping loadTimeline');
            return;
        }

        console.log('FeedScreen: loadTimeline called, refresh:', refresh);
        try {
            if (refresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            let pubkeysToFetch = following;
            console.log('FeedScreen: Following count:', following.length);

            // If no following, use curated global feed
            if (pubkeysToFetch.length === 0) {
                console.log('FeedScreen: No following, using curated global feed');
                try {
                    pubkeysToFetch = CURATED_GLOBAL_FEED.map(npub => {
                        const { data } = nip19.decode(npub);
                        return data as string;
                    });
                    console.log('FeedScreen: Curated pubkeys:', pubkeysToFetch);
                } catch (error) {
                    console.error('FeedScreen: Failed to decode curated feed npubs:', error);
                }
            }

            if (pubkeysToFetch.length === 0) {
                console.log('FeedScreen: No pubkeys to fetch, aborting');
                return;
            }

            console.log('FeedScreen: Fetching timeline for', pubkeysToFetch.length, 'users');
            const events = await fetchTimeline(pubkeysToFetch, 20);
            console.log('FeedScreen: Fetched events:', events.length);

            // Filter out reply events to avoid duplicates
            const topLevelEvents = events.filter(event => !isReply(event));
            console.log('FeedScreen: Top-level events:', topLevelEvents.length);

            // Load profiles for these events
            await loadProfilesForPosts(topLevelEvents);

            if (refresh) {
                setPosts(topLevelEvents);
            } else {
                addPosts(topLevelEvents);
            }

            setHasMore(events.length === 20);
        } catch (error) {
            console.error('FeedScreen: Failed to load timeline:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [following, isContactsLoaded]);

    /**
     * Initial load
     */
    useEffect(() => {
        loadContacts();
    }, [loadContacts]);

    /**
     * Load timeline when contacts are loaded
     */
    useEffect(() => {
        if (isContactsLoaded) {
            loadTimeline();
        }
    }, [isContactsLoaded, loadTimeline]);

    /**
     * Handle refresh
     */
    const handleRefresh = () => {
        loadTimeline(true);
    };

    /**
     * Handle load more
     */
    const handleLoadMore = () => {
        if (!isLoading && hasMore) {
            loadTimeline();
        }
    };

    /**
     * Render post item
     */
    const renderPost = ({ item }: { item: NostrEvent }) => (
        <PostItem
            post={item}
            user={getProfile(item.pubkey)}
        />
    );

    /**
     * Render empty state
     */
    const renderEmpty = () => {
        if (isLoading) return null;

        return (
            <View style={styles.emptyContainer}>
                <Text
                    variant="titleLarge"
                    style={[styles.emptyTitle, { color: theme.colors.textSecondary }]}
                >
                    {t('feed.empty')}
                </Text>
                <Text
                    variant="bodyMedium"
                    style={[styles.emptyText, { color: theme.colors.textTertiary }]}
                >
                    {t('feed.empty_description')}
                </Text>
            </View>
        );
    };

    /**
     * Render footer
     */
    const renderFooter = () => {
        if (!isLoading || isRefreshing) return null;

        return (
            <View style={styles.footer}>
                <ActivityIndicator size="small" color={theme.colors.primary} />
            </View>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <FlatList
                data={posts}
                renderItem={renderPost}
                keyExtractor={(item) => item.id}
                ListEmptyComponent={renderEmpty}
                ListFooterComponent={renderFooter}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={handleRefresh}
                        tintColor={theme.colors.primary}
                    />
                }
            />

            {/* New Post FAB */}
            <FAB
                icon="plus"
                style={[styles.fab, { backgroundColor: theme.colors.primary }]}
                onPress={() => navigation.navigate('NewPost' as never)}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    postCard: {
        padding: 16,
        borderBottomWidth: 1,
    },
    timestamp: {
        marginTop: 8,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
        paddingVertical: 64,
    },
    emptyTitle: {
        marginBottom: 8,
        textAlign: 'center',
    },
    emptyText: {
        textAlign: 'center',
    },
    footer: {
        paddingVertical: 20,
        alignItems: 'center',
    },
    fab: {
        position: 'absolute',
        right: 16,
        bottom: 16,
    },
});
