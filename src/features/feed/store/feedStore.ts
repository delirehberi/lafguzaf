/**
 * Feed Store
 * Manages timeline feed state using Zustand
 */

import { create } from 'zustand';
import { Post } from '../../../types/app';
import { NostrEvent } from '../../../types/nostr';

/**
 * Feed state
 */
interface FeedState {
    // State
    posts: NostrEvent[];
    isLoading: boolean;
    isRefreshing: boolean;
    hasMore: boolean;
    error: string | null;

    // Actions
    setPosts: (posts: NostrEvent[]) => void;
    addPosts: (posts: NostrEvent[]) => void;
    addPost: (post: NostrEvent) => void;
    setLoading: (loading: boolean) => void;
    setRefreshing: (refreshing: boolean) => void;
    setHasMore: (hasMore: boolean) => void;
    setError: (error: string | null) => void;
    reset: () => void;
    updatePostStats: (eventId: string, stats: Partial<NostrEvent>) => void;
}

/**
 * Feed store
 */
export const useFeedStore = create<FeedState>((set) => ({
    posts: [],
    isLoading: false,
    isRefreshing: false,
    hasMore: true,
    error: null,

    setPosts: (posts) => set({ posts }),

    addPosts: (newPosts) =>
        set((state) => {
            const existingIds = new Set(state.posts.map((p) => p.id));
            const uniqueNewPosts = newPosts.filter((p) => !existingIds.has(p.id));
            return {
                posts: [...state.posts, ...uniqueNewPosts],
            };
        }),

    addPost: (post) =>
        set((state) => {
            if (state.posts.some((p) => p.id === post.id)) {
                return state;
            }
            return {
                posts: [post, ...state.posts],
            };
        }),

    setLoading: (loading) => set({ isLoading: loading }),

    setRefreshing: (refreshing) => set({ isRefreshing: refreshing }),

    setHasMore: (hasMore) => set({ hasMore }),

    setError: (error) => set({ error }),

    reset: () =>
        set({
            posts: [],
            isLoading: false,
            isRefreshing: false,
            hasMore: true,
            error: null,
        }),

    updatePostStats: (eventId, stats) =>
        set((state) => ({
            posts: state.posts.map((post) =>
                post.id === eventId ? { ...post, ...stats } : post
            ),
        })),
}));
