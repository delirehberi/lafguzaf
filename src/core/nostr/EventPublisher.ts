/**
 * Event Publisher
 * Handles creation and publishing of Nostr events
 * Supports text notes, long-form content, and metadata updates
 */

import * as nostrTools from 'nostr-tools';
import { NostrEvent, NostrEventKind, UnsignedNostrEvent } from '../../types/nostr';
import { UserProfile } from '../../types/user';
import RelayManager from './RelayManager';

/**
 * Create and sign a Nostr event
 * @param event - Unsigned event
 * @param privateKey - Private key in hex format
 * @returns Signed Nostr event
 */
const createSignedEvent = (event: UnsignedNostrEvent, privateKey: string): NostrEvent => {
    // Convert hex private key to Uint8Array
    const secretKey = new Uint8Array(privateKey.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));

    // Use finalizeEvent from nostr-tools v2
    const signedEvent = nostrTools.finalizeEvent(event as any, secretKey);
    return signedEvent as NostrEvent;
};

/**
 * Publish a text note (kind 1)
 * @param content - Note text content
 * @param privateKey - User's private key
 * @param publicKey - User's public key
 * @param replyTo - Optional event ID to reply to
 * @returns Published event
 */
export const publishNote = async (
    content: string,
    privateKey: string,
    publicKey: string,
    replyTo?: string
): Promise<NostrEvent> => {
    const tags: string[][] = [];

    // Add reply tag if replying
    if (replyTo) {
        tags.push(['e', replyTo, '', 'reply']);
    }

    const unsignedEvent: UnsignedNostrEvent = {
        pubkey: publicKey,
        created_at: Math.floor(Date.now() / 1000),
        kind: NostrEventKind.Text,
        tags,
        content,
    };

    const signedEvent = createSignedEvent(unsignedEvent, privateKey);

    // Publish to relays
    const relayManager = RelayManager.getInstance();
    relayManager.publish(signedEvent);

    return signedEvent;
};

/**
 * Publish a long-form article (kind 30023)
 * @param title - Article title
 * @param content - Article content (markdown)
 * @param privateKey - User's private key
 * @param publicKey - User's public key
 * @param summary - Optional summary
 * @param image - Optional header image URL
 * @returns Published event
 */
export const publishLongForm = async (
    title: string,
    content: string,
    privateKey: string,
    publicKey: string,
    summary?: string,
    image?: string
): Promise<NostrEvent> => {
    const tags: string[][] = [
        ['title', title],
        ['published_at', Math.floor(Date.now() / 1000).toString()],
    ];

    if (summary) {
        tags.push(['summary', summary]);
    }

    if (image) {
        tags.push(['image', image]);
    }

    const unsignedEvent: UnsignedNostrEvent = {
        pubkey: publicKey,
        created_at: Math.floor(Date.now() / 1000),
        kind: NostrEventKind.LongForm,
        tags,
        content,
    };

    const signedEvent = createSignedEvent(unsignedEvent, privateKey);

    // Publish to relays
    const relayManager = RelayManager.getInstance();
    relayManager.publish(signedEvent);

    return signedEvent;
};

/**
 * Publish profile metadata (kind 0)
 * @param profile - User profile data
 * @param privateKey - User's private key
 * @param publicKey - User's public key
 * @returns Published event
 */
export const publishProfile = async (
    profile: Partial<UserProfile>,
    privateKey: string,
    publicKey: string
): Promise<NostrEvent> => {
    const metadata = {
        name: profile.name || '',
        display_name: profile.display_name || '',
        about: profile.about || '',
        picture: profile.picture || '',
        banner: profile.banner || '',
        nip05: profile.nip05 || '',
        lud16: profile.lud16 || '',
        website: profile.website || '',
    };

    const unsignedEvent: UnsignedNostrEvent = {
        pubkey: publicKey,
        created_at: Math.floor(Date.now() / 1000),
        kind: NostrEventKind.Metadata,
        tags: [],
        content: JSON.stringify(metadata),
    };

    const signedEvent = createSignedEvent(unsignedEvent, privateKey);

    // Publish to relays
    const relayManager = RelayManager.getInstance();
    relayManager.publish(signedEvent);

    return signedEvent;
};

/**
 * Publish contact list (kind 3) - following list
 * @param contacts - Array of pubkeys to follow
 * @param privateKey - User's private key
 * @param publicKey - User's public key
 * @returns Published event
 */
export const publishContactList = async (
    contacts: string[],
    privateKey: string,
    publicKey: string
): Promise<NostrEvent> => {
    // Create p tags for each contact
    const tags: string[][] = contacts.map((pubkey) => ['p', pubkey]);

    const unsignedEvent: UnsignedNostrEvent = {
        pubkey: publicKey,
        created_at: Math.floor(Date.now() / 1000),
        kind: NostrEventKind.Contacts,
        tags,
        content: '',
    };

    const signedEvent = createSignedEvent(unsignedEvent, privateKey);

    // Publish to relays
    const relayManager = RelayManager.getInstance();
    relayManager.publish(signedEvent);

    return signedEvent;
};

/**
 * Publish a reaction (like) (kind 7)
 * @param eventId - Event ID to react to
 * @param eventAuthor - Author's pubkey
 * @param privateKey - User's private key
 * @param publicKey - User's public key
 * @param content - Reaction content (usually '+' for like)
 * @returns Published event
 */
export const publishReaction = async (
    eventId: string,
    eventAuthor: string,
    privateKey: string,
    publicKey: string,
    content: string = '+'
): Promise<NostrEvent> => {
    const tags: string[][] = [
        ['e', eventId],
        ['p', eventAuthor],
    ];

    const unsignedEvent: UnsignedNostrEvent = {
        pubkey: publicKey,
        created_at: Math.floor(Date.now() / 1000),
        kind: NostrEventKind.Reaction,
        tags,
        content,
    };

    const signedEvent = createSignedEvent(unsignedEvent, privateKey);

    // Publish to relays
    const relayManager = RelayManager.getInstance();
    relayManager.publish(signedEvent);

    return signedEvent;
};

/**
 * Publish a repost (kind 6)
 * @param event - Event to repost
 * @param privateKey - User's private key
 * @param publicKey - User's public key
 * @returns Published event
 */
export const publishRepost = async (
    event: NostrEvent,
    privateKey: string,
    publicKey: string
): Promise<NostrEvent> => {
    const tags: string[][] = [
        ['e', event.id],
        ['p', event.pubkey],
    ];

    const unsignedEvent: UnsignedNostrEvent = {
        pubkey: publicKey,
        created_at: Math.floor(Date.now() / 1000),
        kind: NostrEventKind.Repost,
        tags,
        content: JSON.stringify(event),
    };

    const signedEvent = createSignedEvent(unsignedEvent, privateKey);

    // Publish to relays
    const relayManager = RelayManager.getInstance();
    relayManager.publish(signedEvent);

    return signedEvent;
};
