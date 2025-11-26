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
import { fetchTimeline, fetchContactList } from '@core/nostr/EventFetcher';
import { NostrEvent } from '../../../types/nostr';
import { Post } from '../../../types/app';
import { PostItem } from '@/features/profile/components/PostItem';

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

    const [following, setFollowing] = useState<string[]>([]);

    /**
     * Load contact list (following)
     */
    const loadContacts = useCallback(async () => {
        if (!publicKey) return;

        try {
            const contacts = await fetchContactList(publicKey);
            setFollowing(contacts);
        } catch (error) {
            console.error('Failed to load contacts:', error);
        }
    }, [publicKey]);

    /**
     * Convert Nostr events to Post format
     */
    const convertEventsToPosts = (events: NostrEvent[]): Post[] => {
        return events.map((event) => ({
            id: event.id,
            pubkey: event.pubkey,
            content: event.content,
            contentType: event.kind === 1 ? 'note' : 'longform',
            created_at: event.created_at,
            likes: 0,
            reposts: 0,
            replies: 0,
        }));
    };

    /**
     * Load timeline
     */
    const loadTimeline = useCallback(async (refresh: boolean = false) => {
        if (following.length === 0) return;

        try {
            if (refresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const events = await fetchTimeline(following, 20);
            const newPosts = convertEventsToPosts(events);

            if (refresh) {
                setPosts(newPosts);
            } else {
                addPosts(newPosts);
            }

            setHasMore(newPosts.length === 20);
        } catch (error) {
            console.error('Failed to load timeline:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [following]);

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
        if (following.length > 0) {
            loadTimeline();
        }
    }, [following]);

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
    const renderPost = ({ item }: { item: Post }) => (
        <View
            style={[
                styles.postCard,
                {
                    backgroundColor: theme.colors.card,
                    borderBottomColor: theme.colors.border,
                },
            ]}
        >
            <Text variant="bodyMedium" style={{ color: theme.colors.text }}>
                {item.content}
            </Text>
            <Text
                variant="bodySmall"
                style={[styles.timestamp, { color: theme.colors.textTertiary }]}
            >
                {new Date(item.created_at * 1000).toLocaleString()}
            </Text>
        </View>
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
