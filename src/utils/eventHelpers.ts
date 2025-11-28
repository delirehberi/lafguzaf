/**
 * Event Helpers
 * Utility functions for working with Nostr events
 */

import { NostrEvent, UnsignedNostrEvent, NostrEventKind } from '../types/nostr';

/**
 * Check if an event is a reply to another event
 */
export const isReply = (event: NostrEvent): boolean => {
    return event.tags.some(tag => tag[0] === 'e');
};

/**
 * Get the event ID this event is replying to
 * Returns the last 'e' tag which is typically the direct parent
 */
export const getReplyToEventId = (event: NostrEvent): string | null => {
    const eTags = event.tags.filter(tag => tag[0] === 'e');
    if (eTags.length === 0) return null;

    // The last 'e' tag is the direct reply-to
    return eTags[eTags.length - 1][1] || null;
};

/**
 * Get the root event ID from tags
 * The first 'e' tag with 'root' marker, or the first 'e' tag if no marker
 */
export const getRootEventId = (event: NostrEvent): string | null => {
    const eTags = event.tags.filter(tag => tag[0] === 'e');
    if (eTags.length === 0) return null;

    // Look for a tag with 'root' marker
    const rootTag = eTags.find(tag => tag[3] === 'root');
    if (rootTag) return rootTag[1];

    // Otherwise, first 'e' tag is the root
    return eTags[0][1] || null;
};

/**
 * Create an unsigned reply event
 */
export const createReplyEvent = (
    content: string,
    replyToEvent: NostrEvent,
    authorPubkey: string
): UnsignedNostrEvent => {
    const tags: string[][] = [];

    // Add 'e' tag for the event being replied to
    tags.push(['e', replyToEvent.id, '', 'reply']);

    // If the reply-to event is also a reply, preserve the root
    const rootId = getRootEventId(replyToEvent);
    if (rootId && rootId !== replyToEvent.id) {
        tags.push(['e', rootId, '', 'root']);
    } else if (!rootId) {
        // This event becomes the root
        tags.push(['e', replyToEvent.id, '', 'root']);
    }

    // Add 'p' tag for the author being replied to
    tags.push(['p', replyToEvent.pubkey]);

    return {
        pubkey: authorPubkey,
        created_at: Math.floor(Date.now() / 1000),
        kind: NostrEventKind.Text,
        tags,
        content,
    };
};

/**
 * Create an unsigned reaction event (like)
 */
export const createReactionEvent = (
    reactToEvent: NostrEvent,
    authorPubkey: string,
    content: string = '+'
): UnsignedNostrEvent => {
    return {
        pubkey: authorPubkey,
        created_at: Math.floor(Date.now() / 1000),
        kind: NostrEventKind.Reaction,
        tags: [
            ['e', reactToEvent.id],
            ['p', reactToEvent.pubkey],
        ],
        content,
    };
};

/**
 * Get mentioned pubkeys from tags
 */
export const getMentionedPubkeys = (event: NostrEvent): string[] => {
    return event.tags
        .filter(tag => tag[0] === 'p')
        .map(tag => tag[1])
        .filter(Boolean);
};

/**
 * Count reactions to an event from a list of reaction events
 */
export const countReactions = (reactions: NostrEvent[]): number => {
    // Filter for positive reactions (+, ❤️, etc.)
    return reactions.filter(r =>
        r.content === '+' ||
        r.content === '❤️' ||
        r.content === '🤙'
    ).length;
};
