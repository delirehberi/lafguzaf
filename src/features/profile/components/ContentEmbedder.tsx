import React from 'react';
import { View, StyleSheet, Image, Linking, Dimensions } from 'react-native';
import { Text } from 'react-native-paper';
import { WebView } from 'react-native-webview';
import { useTheme } from '@theme/ThemeProvider';
import { parseContent, ContentSegment, ContentSegmentType } from '@utils/contentParser';

interface ContentEmbedderProps {
    content: string;
}

const { width: screenWidth } = Dimensions.get('window');
const CONTENT_MAX_WIDTH = screenWidth - 32; // 16px padding on each side

export const ContentEmbedder: React.FC<ContentEmbedderProps> = ({ content }) => {
    const { theme } = useTheme();
    const segments = parseContent(content);

    const renderSegment = (segment: ContentSegment, index: number) => {
        switch (segment.type) {
            case ContentSegmentType.TEXT:
                return (
                    <Text
                        key={index}
                        style={[styles.text, { color: theme.colors.text }]}
                    >
                        {segment.content}
                    </Text>
                );

            case ContentSegmentType.IMAGE:
                return (
                    <View key={index} style={styles.imageContainer}>
                        <Image
                            source={{ uri: segment.content }}
                            style={styles.image}
                            resizeMode="cover"
                        />
                    </View>
                );

            case ContentSegmentType.VIDEO:
                return (
                    <View key={index} style={styles.videoContainer}>
                        <Text
                            style={{ color: theme.colors.primary }}
                            onPress={() => Linking.openURL(segment.content)}
                        >
                            🎥 Video: {segment.content}
                        </Text>
                    </View>
                );

            case ContentSegmentType.YOUTUBE:
                if (!segment.metadata?.videoId) return null;
                return (
                    <View key={index} style={styles.youtubeContainer}>
                        <WebView
                            source={{
                                html: `
                                    <!DOCTYPE html>
                                    <html>
                                    <head>
                                        <meta name="viewport" content="width=device-width, initial-scale=1">
                                        <style>
                                            body { margin: 0; padding: 0; }
                                            iframe { width: 100%; height: 100%; border: none; }
                                        </style>
                                    </head>
                                    <body>
                                        <iframe
                                            src="https://www.youtube.com/embed/${segment.metadata.videoId}"
                                            frameborder="0"
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowfullscreen
                                        ></iframe>
                                    </body>
                                    </html>
                                `,
                            }}
                            style={styles.youtube}
                            scrollEnabled={false}
                        />
                    </View>
                );

            case ContentSegmentType.LINK:
                return (
                    <Text
                        key={index}
                        style={{ color: theme.colors.primary }}
                        onPress={() => Linking.openURL(segment.content)}
                    >
                        {segment.content}
                    </Text>
                );

            case ContentSegmentType.MENTION:
                return (
                    <Text
                        key={index}
                        style={[
                            styles.mention,
                            { color: theme.colors.primary },
                        ]}
                    >
                        @{segment.metadata?.npub?.substring(0, 8)}...
                    </Text>
                );

            default:
                return null;
        }
    };

    return (
        <View style={styles.container}>
            {segments.map((segment, index) => renderSegment(segment, index))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    text: {
        fontSize: 16,
        lineHeight: 24,
        maxWidth: '100%'
    },
    imageContainer: {
        width: '100%',
        marginVertical: 8,
        borderRadius: 12,
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: 200,
        backgroundColor: '#f0f0f0',
    },
    videoContainer: {
        width: '100%',
        marginVertical: 8,
    },
    youtubeContainer: {
        width: '100%',
        height: 200,
        marginVertical: 8,
        borderRadius: 12,
        overflow: 'hidden',
    },
    youtube: {
        flex: 1,
    },
    mention: {
        fontWeight: 'bold',
    },
});
