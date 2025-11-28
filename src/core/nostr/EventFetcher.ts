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
    const relayManager = RelayManager.getInstance();
    await relayManager.ensureConnection();

    return new Promise((resolve) => {
        const subId = generateSubId();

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
 * Fetch multiple user profiles
 * @param pubkeys - Array of public keys
 * @returns Map of pubkey to UserProfile
 */
export const fetchUserProfiles = async (pubkeys: string[]): Promise<Map<string, UserProfile>> => {
    if (pubkeys.length === 0) return new Map();

    const relayManager = RelayManager.getInstance();
    await relayManager.ensureConnection();

    return new Promise((resolve) => {
        const subId = generateSubId();

        const profiles = new Map<string, UserProfile>();
        let eoseCount = 0;
        const expectedEoseCount = relayManager.getConnectedCount();

        const filter: NostrFilter = {
            authors: pubkeys,
            kinds: [NostrEventKind.Metadata],
        };

        relayManager.subscribe(
            subId,
            [filter],
            (event: NostrEvent) => {
                try {
                    const metadata = JSON.parse(event.content);
                    const profile: UserProfile = {
                        pubkey: event.pubkey,
                        ...metadata,
                    };
                    profiles.set(event.pubkey, profile);
                } catch (error) {
                    console.error('Failed to parse profile metadata:', error);
                }
            },
            () => {
                eoseCount++;
                if (eoseCount >= expectedEoseCount) {
                    relayManager.unsubscribe(subId);
                    resolve(profiles);
                }
            }
        );

        // Timeout after 5 seconds
        setTimeout(() => {
            relayManager.unsubscribe(subId);
            resolve(profiles);
        }, 5000);
    });
};

/**
 * Fetch user's contact list (following)
 * @param pubkey - User's public key
 * @returns Array of followed pubkeys
 */
export const fetchContactList = async (pubkey: string): Promise<string[]> => {
    console.log('EventFetcher: fetchContactList for', pubkey);

    const relayManager = RelayManager.getInstance();
    await relayManager.ensureConnection();

    return new Promise((resolve) => {
        const subId = generateSubId();

        const contactEvents: NostrEvent[] = [];
        let eoseCount = 0;
        const expectedEoseCount = relayManager.getConnectedCount();
        console.log('EventFetcher: Connected relays:', expectedEoseCount);

        const filter: NostrFilter = {
            authors: [pubkey],
            kinds: [NostrEventKind.Contacts],
            limit: 1,
            // Better to not limit strict 1 if we want to be sure we get the absolute latest across relays? 
            // Actually limit 1 per relay is fine, we just need to collect them all.
        };

        relayManager.subscribe(
            subId,
            [filter],
            (event: NostrEvent) => {
                console.log('EventFetcher: Received contact event from', event.pubkey);
                contactEvents.push(event);
            },
            () => {
                eoseCount++;
                if (eoseCount >= expectedEoseCount) {
                    console.log('EventFetcher: EOSE reached for contacts');
                    relayManager.unsubscribe(subId);
                    processContactEvents(contactEvents, resolve);
                }
            }
        );

        // Timeout after 5 seconds
        setTimeout(() => {
            console.log('EventFetcher: Timeout for contacts');
            relayManager.unsubscribe(subId);
            processContactEvents(contactEvents, resolve);
        }, 5000);
    });
};

/**
 * Process collected contact events and resolve with the latest list
 */
const processContactEvents = (events: NostrEvent[], resolve: (contacts: string[]) => void) => {
    if (events.length === 0) {
        console.log('EventFetcher: No contact events found');
        resolve([]);
        return;
    }

    // Sort by created_at descending
    events.sort((a, b) => b.created_at - a.created_at);

    // Use the latest event
    const latestEvent = events[0];
    const contacts = latestEvent.tags
        .filter((tag) => tag[0] === 'p')
        .map((tag) => tag[1]);

    console.log('EventFetcher: Resolved contacts count:', contacts.length);
    resolve(contacts);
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
    console.log('EventFetcher: fetchTimeline for', followingPubkeys.length, 'users');

    const relayManager = RelayManager.getInstance();
    await relayManager.ensureConnection();

    return new Promise((resolve) => {
        const subId = generateSubId();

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
                    console.log('EventFetcher: EOSE reached for timeline');
                    relayManager.unsubscribe(subId);
                    // Sort by created_at descending
                    events.sort((a, b) => b.created_at - a.created_at);
                    resolve(events);
                }
            }
        );

        // Timeout after 10 seconds
        setTimeout(() => {
            console.log('EventFetcher: Timeout for timeline');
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
 * Fetch a single event by ID
 * @param eventId - Event ID to fetch
 * @returns Event or null
 */
export const fetchEvent = async (eventId: string): Promise<NostrEvent | null> => {
    const relayManager = RelayManager.getInstance();
    await relayManager.ensureConnection();

    return new Promise((resolve) => {
        const subId = generateSubId();

        let event: NostrEvent | null = null;
        let eoseCount = 0;
        const expectedEoseCount = relayManager.getConnectedCount();

        const filter: NostrFilter = {
            ids: [eventId],
        };

        relayManager.subscribe(
            subId,
            [filter],
            (receivedEvent: NostrEvent) => {
                event = receivedEvent;
            },
            () => {
                eoseCount++;
                if (eoseCount >= expectedEoseCount) {
                    relayManager.unsubscribe(subId);
                    resolve(event);
                }
            }
        );

        // Timeout after 3 seconds
        setTimeout(() => {
            relayManager.unsubscribe(subId);
            resolve(event);
        }, 3000);
    });
};

/**
 * Fetch replies to an event
 * @param eventId - Event ID to fetch replies for
 * @param limit - Maximum number of replies
 * @returns Array of reply events
 */
export const fetchReplies = async (
    eventId: string,
    limit: number = 10
): Promise<NostrEvent[]> => {
    const relayManager = RelayManager.getInstance();
    await relayManager.ensureConnection();

    return new Promise((resolve) => {
        const subId = generateSubId();

        const replies: NostrEvent[] = [];
        const eventIds = new Set<string>();
        let eoseCount = 0;
        const expectedEoseCount = relayManager.getConnectedCount();

        const filter: NostrFilter = {
            kinds: [NostrEventKind.Text],
            '#e': [eventId],
            limit,
        };

        relayManager.subscribe(
            subId,
            [filter],
            (event: NostrEvent) => {
                if (!eventIds.has(event.id)) {
                    eventIds.add(event.id);
                    replies.push(event);
                }
            },
            () => {
                eoseCount++;
                if (eoseCount >= expectedEoseCount) {
                    relayManager.unsubscribe(subId);
                    // Sort by created_at ascending (oldest first)
                    replies.sort((a, b) => a.created_at - b.created_at);
                    resolve(replies);
                }
            }
        );

        // Timeout after 5 seconds
        setTimeout(() => {
            relayManager.unsubscribe(subId);
            replies.sort((a, b) => a.created_at - b.created_at);
            resolve(replies);
        }, 5000);
    });
};

/**
 * Publish a signed event to all connected relays
 * @param event - Signed Nostr event
 * @returns Promise that resolves when event is published
 */
export const publishEvent = async (event: NostrEvent): Promise<void> => {
    const relayManager = RelayManager.getInstance();
    await relayManager.ensureConnection();

    relayManager.publish(event);
};

/**
 * Unsubscribe from a subscription
 * @param subscriptionId - Subscription ID to cancel
 */
export const unsubscribe = (subscriptionId: string): void => {
    const relayManager = RelayManager.getInstance();
    relayManager.unsubscribe(subscriptionId);
};
