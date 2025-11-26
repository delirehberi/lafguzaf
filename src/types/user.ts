/**
 * User Profile Types
 * Defines structures for user profiles and metadata
 */

/**
 * User Profile Metadata (Nostr Kind 0)
 */
export interface UserProfile {
    pubkey: string;
    name?: string;
    display_name?: string;
    about?: string;
    picture?: string;
    banner?: string;
    nip05?: string;
    lud16?: string; // Lightning address
    website?: string;
}

/**
 * User profile with statistics
 */
export interface UserProfileWithStats extends UserProfile {
    followersCount: number;
    followingCount: number;
    postsCount: number;
    isFollowing?: boolean;
}

/**
 * Contact entry in contact list
 */
export interface Contact {
    pubkey: string;
    relay?: string;
    petname?: string;
}
