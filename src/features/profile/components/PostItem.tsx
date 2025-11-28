import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Avatar } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { NostrEvent } from '../../../types/nostr';
import { formatRelativeTime } from '@utils/formatters';
import { useTheme } from '@theme/ThemeProvider';
import { ContentEmbedder } from './ContentEmbedder';

interface PostItemProps {
    post: NostrEvent;
    user?: {
        name?: string;
        display_name?: string;
        picture?: string;
        pubkey?: string;
    } | null;
}

export const PostItem: React.FC<PostItemProps> = ({ post, user }) => {
    const { theme } = useTheme();
    const { t } = useTranslation();

    return (
        <View style={[styles.container, { borderBottomColor: theme.colors.border }]}>
            <View style={styles.header}>
                <View style={styles.userInfo}>
                    {user?.picture ? (
                        <Avatar.Image size={40} source={{ uri: user.picture }} />
                    ) : (
                        <Avatar.Icon size={40} icon="account" style={{ backgroundColor: theme.colors.primary }} />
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
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 16,
        borderBottomWidth: 1,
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
    contentText: {
        fontSize: 16,
        lineHeight: 24,
        width: '100%'
    },
    imageContainer: {
        marginVertical: 8,
        borderRadius: 12,
        overflow: 'hidden',
    },
    postImage: {
        width: '100%',
        backgroundColor: '#f0f0f0',
    },
});
