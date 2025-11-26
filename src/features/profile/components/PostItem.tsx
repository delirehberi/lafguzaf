import React from 'react';
import { View, StyleSheet, Image, TouchableOpacity, Linking } from 'react-native';
import { Text, Avatar, useTheme as usePaperTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { NostrEvent } from '../../../types/nostr';
import { formatRelativeTime } from '@utils/formatters';
import { useTheme } from '@theme/ThemeProvider';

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
    const navigation = useNavigation();

    const renderContent = (content: string) => {
        if (!content) return null;

        // Split by whitespace to handle links and mentions roughly
        // A better approach would be using a proper parser, but this is a start
        const words = content.split(/(\s+)/);

        return words.map((word, index) => {
            // Check for Image URL
            if (word.match(/^https?:\/\/.*\.(jpeg|jpg|gif|png|webp)(\?.*)?$/i)) {
                return (
                    <View key={index} style={styles.imageContainer}>
                        <Image
                            source={{ uri: word }}
                            style={styles.postImage}
                            resizeMode="cover"
                        />
                    </View>
                );
            }

            // Check for URL
            if (word.match(/^https?:\/\/[^\s]+$/)) {
                return (
                    <Text
                        key={index}
                        style={{ color: theme.colors.primary }}
                        onPress={() => Linking.openURL(word)}
                    >
                        {word}
                    </Text>
                );
            }

            // Check for Mention (nostr:npub...)
            if (word.startsWith('nostr:npub')) {
                // Extract npub
                const npub = word.replace('nostr:', '');
                return (
                    <Text
                        key={index}
                        style={{ color: theme.colors.primary, fontWeight: 'bold' }}
                        onPress={() => {
                            // Navigate to profile
                            // Assuming 'Profile' route accepts pubkey or npub
                            // We might need to decode npub to hex if the screen expects hex
                            console.log('Navigate to profile:', npub);
                            // navigation.navigate('Profile', { userId: npub }); 
                        }}
                    >
                        @{npub.substring(0, 8)}...
                    </Text>
                );
            }

            // Check for @mention (legacy or simple text)
            if (word.startsWith('@') && word.length > 1) {
                return (
                    <Text
                        key={index}
                        style={{ color: theme.colors.primary, fontWeight: 'bold' }}
                    >
                        {word}
                    </Text>
                );
            }

            return <Text key={index} style={{ color: theme.colors.text }}>{word}</Text>;
        });
    };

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
                <Text style={[styles.contentText, { color: theme.colors.text }]}>
                    {renderContent(post.content)}
                </Text>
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
    },
    imageContainer: {
        marginVertical: 8,
        borderRadius: 12,
        overflow: 'hidden',
    },
    postImage: {
        width: '100%',
        height: 200,
        backgroundColor: '#f0f0f0',
    },
});
