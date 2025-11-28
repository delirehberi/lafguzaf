import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Text, Avatar } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { NostrEvent } from '../../../types/nostr';
import { formatRelativeTime } from '@utils/formatters';
import { useTheme } from '@theme/ThemeProvider';
import { ContentEmbedder } from './ContentEmbedder';
import { isReply, getReplyToEventId, createReactionEvent } from '@utils/eventHelpers';
import { fetchEvent, fetchReplies, publishEvent, fetchUserProfiles } from '@core/nostr/EventFetcher';
import { signEvent } from '@core/nostr/KeyManager';
import { useAuthStore } from '@features/auth/store/authStore';
import { useProfileStore } from '@features/profile/store/profileStore';
import { getCredentials } from '@core/storage/SecureStorage';

interface PostItemProps {
    post: NostrEvent;
    user?: {
        name?: string;
        display_name?: string;
        picture?: string;
        pubkey?: string;
    } | null;
    depth?: number;
    showReplies?: boolean;
    onReply?: (post: NostrEvent) => void;
}

export const PostItem: React.FC<PostItemProps> = ({
    post,
    user,
    depth = 0,
    showReplies = true,
    onReply
}) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const { publicKey } = useAuthStore();
    const { getProfile, setProfile } = useProfileStore();

    const [parentPost, setParentPost] = useState<NostrEvent | null>(null);
    const [replies, setReplies] = useState<NostrEvent[]>([]);
    const [likeCount, setLikeCount] = useState(0);
    const [isLiked, setIsLiked] = useState(false);
    const [showAllReplies, setShowAllReplies] = useState(false);

    const MAX_DEPTH = 2;
    const MAX_VISIBLE_REPLIES = 3;

    // Load parent post if this is a reply
    useEffect(() => {
        if (depth === 0 && isReply(post)) {
            const parentId = getReplyToEventId(post);
            if (parentId) {
                fetchEvent(parentId).then(setParentPost);
            }
        }
    }, [post, depth]);

    // Load replies and their authors if we haven't reached max depth
    useEffect(() => {
        if (showReplies && depth < MAX_DEPTH) {
            fetchReplies(post.id, 20).then(async (replyEvents) => {
                setReplies(replyEvents);

                // Fetch profiles for reply authors
                const authorsToFetch = replyEvents
                    .map(r => r.pubkey)
                    .filter(pubkey => !getProfile(pubkey));

                if (authorsToFetch.length > 0) {
                    const profiles = await fetchUserProfiles(authorsToFetch);
                    profiles.forEach((profile, pubkey) => {
                        setProfile(pubkey, {
                            ...profile,
                            followersCount: 0,
                            followingCount: 0,
                            postsCount: 0
                        });
                    });
                }
            });
        }
    }, [post.id, depth, showReplies, getProfile, setProfile]);

    const handleLike = async () => {
        if (isLiked || !publicKey) return;

        try {
            const credentials = await getCredentials();
            if (!credentials.privateKey) return;

            const unsignedReaction = createReactionEvent(post, publicKey);
            const signedReaction = signEvent(unsignedReaction, credentials.privateKey);

            await publishEvent(signedReaction);
            setIsLiked(true);
            setLikeCount(prev => prev + 1);
        } catch (error) {
            console.error('Failed to publish like:', error);
        }
    };

    const handleReplyPress = () => {
        if (onReply) {
            onReply(post);
        }
    };

    const visibleReplies = showAllReplies ? replies : replies.slice(0, MAX_VISIBLE_REPLIES);
    const hiddenRepliesCount = replies.length - MAX_VISIBLE_REPLIES;

    return (
        <View style={[
            styles.container,
            {
                borderBottomColor: theme.colors.border,
                marginLeft: depth * 16,
            }
        ]}>
            {/* Parent Post (if reply and depth 0) */}
            {depth === 0 && parentPost && (
                <View style={styles.parentContainer}>
                    <PostItem
                        post={parentPost}
                        depth={-1}
                        showReplies={false}
                    />
                    <View style={[styles.replyLine, { backgroundColor: theme.colors.border }]} />
                </View>
            )}

            {/* Main Post */}
            <View style={styles.header}>
                <View style={styles.userInfo}>
                    {user?.picture ? (
                        <Avatar.Image size={40} source={{ uri: user.picture }} />
                    ) : (
                        <Avatar.Icon
                            size={40}
                            icon="account"
                            style={{ backgroundColor: theme.colors.primary }}
                        />
                    )}
                    <View style={styles.userMeta}>
                        <Text variant="titleMedium" style={[styles.userName, { color: theme.colors.text }]}>
                            {user?.display_name || user?.name || 'Unknown'}
                        </Text>
                        <Text variant="bodySmall" style={{ color: theme.colors.textSecondary }}>
                            @{user?.name || 'unknown'} • {formatRelativeTime(post.created_at, t)}
                        </Text>
                    </View>
                </View>
            </View>

            <View style={styles.content}>
                <ContentEmbedder content={post.content} />
            </View>

            {/* Action Buttons */}
            {depth >= 0 && (
                <View style={styles.actions}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={handleReplyPress}
                    >
                        <Text style={[styles.actionEmoji, { color: theme.colors.textSecondary }]}>
                            ↩️
                        </Text>
                        <Text style={[styles.actionText, { color: theme.colors.textSecondary }]}>
                            {replies.length > 0 ? replies.length : ''}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={handleLike}
                        disabled={isLiked}
                    >
                        <Text style={[
                            styles.actionEmoji,
                            { color: isLiked ? theme.colors.error : theme.colors.textSecondary }
                        ]}>
                            {isLiked ? '❤️' : '🤍'}
                        </Text>
                        <Text style={[
                            styles.actionText,
                            { color: isLiked ? theme.colors.error : theme.colors.textSecondary }
                        ]}>
                            {likeCount > 0 ? likeCount : ''}
                        </Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Replies */}
            {showReplies && depth < MAX_DEPTH && visibleReplies.length > 0 && (
                <View style={styles.repliesContainer}>
                    {visibleReplies.map(reply => (
                        <PostItem
                            key={reply.id}
                            post={reply}
                            user={getProfile(reply.pubkey)}
                            depth={depth + 1}
                            showReplies={depth + 1 < MAX_DEPTH}
                            onReply={onReply}
                        />
                    ))}
                    {hiddenRepliesCount > 0 && !showAllReplies && (
                        <TouchableOpacity
                            style={styles.moreButton}
                            onPress={() => setShowAllReplies(true)}
                        >
                            <Text style={{ color: theme.colors.primary }}>
                                {t('common.more')} ({hiddenRepliesCount} {t('post.more_replies')})
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 16,
        borderBottomWidth: 1,
    },
    parentContainer: {
        marginBottom: 8,
        opacity: 0.7,
    },
    replyLine: {
        width: 2,
        height: 12,
        marginLeft: 20,
        marginVertical: 4,
    },
    header: {
        flexDirection: 'row',
        marginBottom: 8,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    userMeta: {
        marginLeft: 12,
    },
    userName: {
        fontWeight: 'bold',
    },
    content: {
        marginTop: 4,
    },
    actions: {
        flexDirection: 'row',
        marginTop: 8,
        gap: 16,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    actionEmoji: {
        fontSize: 18,
    },
    actionText: {
        fontSize: 14,
    },
    repliesContainer: {
        marginTop: 8,
    },
    moreButton: {
        padding: 8,
        marginTop: 4,
    },
});
