/**
 * General App Types
 * Common types used across the application
 */

/**
 * Theme modes
 */
export type ThemeMode = 'light' | 'dark' | 'auto';

/**
 * Supported languages
 */
export type Language = 'tr' | 'en';

/**
 * Content type for posts
 */
export type ContentType = 'note' | 'longform';

/**
 * Post with metadata for UI display
 */
export interface Post {
    id: string;
    pubkey: string;
    content: string;
    contentType: ContentType;
    created_at: number;
    authorName?: string;
    authorPicture?: string;
    images?: string[];
    likes: number;
    reposts: number;
    replies: number;
    isLiked?: boolean;
    isReposted?: boolean;
}

/**
 * API Response wrapper
 */
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
}

/**
 * Pagination state
 */
export interface PaginationState {
    page: number;
    hasMore: boolean;
    isLoading: boolean;
}
