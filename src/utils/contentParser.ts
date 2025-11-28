/**
 * Content Parser
 * Parses Nostr post content to identify and extract media elements
 */

export enum ContentSegmentType {
    TEXT = 'text',
    IMAGE = 'image',
    VIDEO = 'video',
    YOUTUBE = 'youtube',
    LINK = 'link',
    MENTION = 'mention',
}

export interface ContentSegment {
    type: ContentSegmentType;
    content: string;
    metadata?: {
        videoId?: string; // For YouTube
        npub?: string; // For mentions
    };
}

/**
 * Extract YouTube video ID from URL
 */
const extractYouTubeId = (url: string): string | null => {
    const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
        /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    ];

    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match) return match[1];
    }
    return null;
};

/**
 * Check if URL is an image
 */
const isImageUrl = (url: string): boolean => {
    return /\.(jpeg|jpg|gif|png|webp)(\?.*)?$/i.test(url);
};

/**
 * Check if URL is a video
 */
const isVideoUrl = (url: string): boolean => {
    return /\.(mp4|webm|mov)(\?.*)?$/i.test(url);
};

/**
 * Check if URL is YouTube
 */
const isYouTubeUrl = (url: string): boolean => {
    return /(?:youtube\.com|youtu\.be)/.test(url);
};

/**
 * Parse content and extract segments
 */
export const parseContent = (content: string): ContentSegment[] => {
    if (!content) return [];

    const segments: ContentSegment[] = [];
    const words = content.split(/(\s+)/);
    let textBuffer = '';

    const flushTextBuffer = () => {
        if (textBuffer.trim()) {
            segments.push({
                type: ContentSegmentType.TEXT,
                content: textBuffer,
            });
            textBuffer = '';
        }
    };

    for (const word of words) {
        // Check for URLs
        if (word.match(/^https?:\/\/[^\s]+$/)) {
            flushTextBuffer();

            // YouTube
            if (isYouTubeUrl(word)) {
                const videoId = extractYouTubeId(word);
                if (videoId) {
                    segments.push({
                        type: ContentSegmentType.YOUTUBE,
                        content: word,
                        metadata: { videoId },
                    });
                    continue;
                }
            }

            // Image
            if (isImageUrl(word)) {
                segments.push({
                    type: ContentSegmentType.IMAGE,
                    content: word,
                });
                continue;
            }

            // Video
            if (isVideoUrl(word)) {
                segments.push({
                    type: ContentSegmentType.VIDEO,
                    content: word,
                });
                continue;
            }

            // Regular link
            segments.push({
                type: ContentSegmentType.LINK,
                content: word,
            });
            continue;
        }

        // Check for Nostr mentions
        if (word.startsWith('nostr:npub')) {
            flushTextBuffer();
            const npub = word.replace('nostr:', '');
            segments.push({
                type: ContentSegmentType.MENTION,
                content: word,
                metadata: { npub },
            });
            continue;
        }

        // Regular text
        textBuffer += word;
    }

    flushTextBuffer();
    return segments;
};
