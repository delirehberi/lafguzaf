/**
 * Event Fetcher
 * Handles fetching and subscribing to Nostr events from relays
 * Provides methods for querying user profiles, timelines, and specific events
 */

import { NostrEvent, NostrFilter, NostrEventKind } from '../../types/nostr';
import { UserProfile } from '../../types/user';
import RelayManager from './RelayManager';

/**
 * Generate a unique subscription ID
 */
const generateSubId = (): string => {
    return `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Fetch user profile metadata
 * @param pubkey - User's public key
 * @returns User profile or null
 */
export const fetchUserProfile = async (pubkey: string): Promise<UserProfile | null> => {
    return new Promise((resolve) => {
        const subId = generateSubId();
        const relayManager = RelayManager.getInstance();

        let profile: UserProfile | null = null;
        let eoseCount = 0;
        const expectedEoseCount = relayManager.getConnectedCount();

        const filter: NostrFilter = {
            authors: [pubkey],
            kinds: [NostrEventKind.Metadata],
            limit: 1,
        };

        relayManager.subscribe(
            subId,
            [filter],
            (event: NostrEvent) => {
                try {
                    const metadata = JSON.parse(event.content);
                    profile = {
                        pubkey,
                        ...metadata,
                    };
                } catch (error) {
                    console.error('Failed to parse profile metadata:', error);
                }
            },
            () => {
                eoseCount++;
                if (eoseCount >= expectedEoseCount) {
                    relayManager.unsubscribe(subId);
                    resolve(profile);
                }
            }
        );

        // Timeout after 5 seconds
        setTimeout(() => {
            relayManager.unsubscribe(subId);
            resolve(profile);
        }, 5000);
    });
};

/**
 * Fetch user's contact list (following)
 * @param pubkey - User's public key
 * @returns Array of followed pubkeys
 */
export const fetchContactList = async (pubkey: string): Promise<string[]> => {
    return new Promise((resolve) => {
        const subId = generateSubId();
        const relayManager = RelayManager.getInstance();

        let contacts: string[] = [];
        let eoseCount = 0;
        const expectedEoseCount = relayManager.getConnectedCount();

        const filter: NostrFilter = {
            authors: [pubkey],
            kinds: [NostrEventKind.Contacts],
            limit: 1,
        };

        relayManager.subscribe(
            subId,
            [filter],
            (event: NostrEvent) => {
                // Extract p tags (contacts)
                contacts = event.tags
                    .filter((tag) => tag[0] === 'p')
                    .map((tag) => tag[1]);
            },
            () => {
                eoseCount++;
                if (eoseCount >= expectedEoseCount) {
                    relayManager.unsubscribe(subId);
                    resolve(contacts);
                }
            }
        );

        // Timeout after 5 seconds
        setTimeout(() => {
            relayManager.unsubscribe(subId);
            resolve(contacts);
        }, 5000);
    });
};

/**
 * Fetch timeline events from followed users
 * @param followingPubkeys - Array of pubkeys being followed
 * @param limit - Number of events to fetch
 * @param until - Fetch events before this timestamp
 * @returns Array of events
 */
export const fetchTimeline = async (
    followingPubkeys: string[],
    limit: number = 20,
    until?: number
): Promise<NostrEvent[]> => {
    return new Promise((resolve) => {
        const subId = generateSubId();
        const relayManager = RelayManager.getInstance();

        const events: NostrEvent[] = [];
        const eventIds = new Set<string>();
        let eoseCount = 0;
        const expectedEoseCount = relayManager.getConnectedCount();

        const filter: NostrFilter = {
            authors: followingPubkeys,
            kinds: [NostrEventKind.Text, NostrEventKind.LongForm],
            limit,
        };

        if (until) {
            filter.until = until;
        }

        relayManager.subscribe(
            subId,
            [filter],
            (event: NostrEvent) => {
                // Deduplicate events
                if (!eventIds.has(event.id)) {
                    eventIds.add(event.id);
                    events.push(event);
                }
            },
            () => {
                eoseCount++;
                if (eoseCount >= expectedEoseCount) {
                    relayManager.unsubscribe(subId);
                    // Sort by created_at descending
                    events.sort((a, b) => b.created_at - a.created_at);
                    resolve(events);
                }
            }
        );

        // Timeout after 10 seconds
        setTimeout(() => {
            relayManager.unsubscribe(subId);
            events.sort((a, b) => b.created_at - a.created_at);
            resolve(events);
        }, 10000);
    });
};

/**
 * Fetch posts by a specific user
 * @param pubkey - User's public key
 * @param limit - Number of posts to fetch
 * @param until - Fetch events before this timestamp
 * @returns Array of events
 */
export const fetchUserPosts = async (
    pubkey: string,
    limit: number = 20,
    until?: number
): Promise<NostrEvent[]> => {
    return new Promise((resolve) => {
        const subId = generateSubId();
        const relayManager = RelayManager.getInstance();

        const events: NostrEvent[] = [];
        const eventIds = new Set<string>();
        let eoseCount = 0;
        const expectedEoseCount = relayManager.getConnectedCount();

        const filter: NostrFilter = {
            authors: [pubkey],
            kinds: [NostrEventKind.Text, NostrEventKind.LongForm],
            limit,
        };

        if (until) {
            filter.until = until;
        }

        relayManager.subscribe(
            subId,
            [filter],
            (event: NostrEvent) => {
                if (!eventIds.has(event.id)) {
                    eventIds.add(event.id);
                    events.push(event);
                }
            },
            () => {
                eoseCount++;
                if (eoseCount >= expectedEoseCount) {
                    relayManager.unsubscribe(subId);
                    events.sort((a, b) => b.created_at - a.created_at);
                    resolve(events);
                }
            }
        );

        // Timeout after 10 seconds
        setTimeout(() => {
            relayManager.unsubscribe(subId);
            events.sort((a, b) => b.created_at - a.created_at);
            resolve(events);
        }, 10000);
    });
};

/**
 * Fetch reactions for an event
 * @param eventId - Event ID
 * @returns Array of reaction events
 */
export const fetchReactions = async (eventId: string): Promise<NostrEvent[]> => {
    return new Promise((resolve) => {
        const subId = generateSubId();
        const relayManager = RelayManager.getInstance();

        const reactions: NostrEvent[] = [];
        let eoseCount = 0;
        const expectedEoseCount = relayManager.getConnectedCount();

        const filter: NostrFilter = {
            kinds: [NostrEventKind.Reaction],
            '#e': [eventId],
        };

        relayManager.subscribe(
            subId,
            [filter],
            (event: NostrEvent) => {
                reactions.push(event);
            },
            () => {
                eoseCount++;
                if (eoseCount >= expectedEoseCount) {
                    relayManager.unsubscribe(subId);
                    resolve(reactions);
                }
            }
        );

        // Timeout after 5 seconds
        setTimeout(() => {
            relayManager.unsubscribe(subId);
            resolve(reactions);
        }, 5000);
    });
};

/**
 * Subscribe to real-time timeline updates
 * @param followingPubkeys - Array of pubkeys being followed
 * @param onEvent - Callback for new events
 * @returns Subscription ID for unsubscribing
 */
export const subscribeToTimeline = (
    followingPubkeys: string[],
    onEvent: (event: NostrEvent) => void
): string => {
    const subId = generateSubId();
    const relayManager = RelayManager.getInstance();

    const filter: NostrFilter = {
        authors: followingPubkeys,
        kinds: [NostrEventKind.Text, NostrEventKind.LongForm],
        since: Math.floor(Date.now() / 1000),
    };

    relayManager.subscribe(subId, [filter], onEvent);

    return subId;
};

/**
 * Unsubscribe from a subscription
 * @param subscriptionId - Subscription ID to cancel
 */
export const unsubscribe = (subscriptionId: string): void => {
    const relayManager = RelayManager.getInstance();
    relayManager.unsubscribe(subscriptionId);
};
