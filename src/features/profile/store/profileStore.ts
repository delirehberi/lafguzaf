/**
 * Profile Store
 * Manages user profile state using Zustand
 */

import { create } from 'zustand';
import { UserProfileWithStats } from '@types/user';

/**
 * Profile state
 */
interface ProfileState {
    // State
    currentProfile: UserProfileWithStats | null;
    profiles: Map<string, UserProfileWithStats>;
    isLoading: boolean;
    error: string | null;

    // Actions
    setCurrentProfile: (profile: UserProfileWithStats | null) => void;
    setProfile: (pubkey: string, profile: UserProfileWithStats) => void;
    getProfile: (pubkey: string) => UserProfileWithStats | undefined;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    updateFollowStatus: (pubkey: string, isFollowing: boolean) => void;
    reset: () => void;
}

/**
 * Profile store
 */
export const useProfileStore = create<ProfileState>((set, get) => ({
    currentProfile: null,
    profiles: new Map(),
    isLoading: false,
    error: null,

    setCurrentProfile: (profile) => set({ currentProfile: profile }),

    setProfile: (pubkey, profile) =>
        set((state) => {
            const newProfiles = new Map(state.profiles);
            newProfiles.set(pubkey, profile);
            return { profiles: newProfiles };
        }),

    getProfile: (pubkey) => get().profiles.get(pubkey),

    setLoading: (loading) => set({ isLoading: loading }),

    setError: (error) => set({ error }),

    updateFollowStatus: (pubkey, isFollowing) =>
        set((state) => {
            const newProfiles = new Map(state.profiles);
            const profile = newProfiles.get(pubkey);
            if (profile) {
                newProfiles.set(pubkey, { ...profile, isFollowing });
            }

            // Also update current profile if it matches
            const currentProfile = state.currentProfile;
            if (currentProfile && currentProfile.pubkey === pubkey) {
                return {
                    profiles: newProfiles,
                    currentProfile: { ...currentProfile, isFollowing },
                };
            }

            return { profiles: newProfiles };
        }),

    reset: () =>
        set({
            currentProfile: null,
            profiles: new Map(),
            isLoading: false,
            error: null,
        }),
}));
