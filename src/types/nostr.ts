/**
 * Nostr Event Types
 * Defines TypeScript interfaces for Nostr protocol events and structures
 */

/**
 * Nostr Event - Base structure for all Nostr events
 */
export interface NostrEvent {
    id: string;
    pubkey: string;
    created_at: number;
    kind: number;
    tags: string[][];
    content: string;
    sig: string;
}

/**
 * Unsigned Nostr Event - Event before signing
 */
export interface UnsignedNostrEvent {
    pubkey: string;
    created_at: number;
    kind: number;
    tags: string[][];
    content: string;
}

/**
 * Nostr Event Kinds - Standard event type identifiers
 */
export enum NostrEventKind {
    Metadata = 0,        // User profile metadata
    Text = 1,            // Short text note
    RecommendRelay = 2,  // Relay recommendation
    Contacts = 3,        // Contact list (following)
    DirectMessage = 4,   // Encrypted direct message
    Deletion = 5,        // Event deletion
    Repost = 6,          // Repost/boost
    Reaction = 7,        // Reaction (like)
    LongForm = 30023,    // Long-form content
}

/**
 * Relay connection status
 */
export enum RelayStatus {
    Connecting = 'connecting',
    Connected = 'connected',
    Disconnected = 'disconnected',
    Error = 'error',
}

/**
 * Relay information
 */
export interface RelayInfo {
    url: string;
    status: RelayStatus;
    error?: string;
}

/**
 * Nostr Filter - Used to query events from relays
 */
export interface NostrFilter {
    ids?: string[];
    authors?: string[];
    kinds?: number[];
    '#e'?: string[];
    '#p'?: string[];
    since?: number;
    until?: number;
    limit?: number;
}

/**
 * Subscription callback for relay events
 */
export type SubscriptionCallback = (event: NostrEvent) => void;

/**
 * Relay message types
 */
export type RelayMessage =
    | ['EVENT', string, NostrEvent]
    | ['OK', string, boolean, string]
    | ['EOSE', string]
    | ['CLOSED', string, string]
    | ['NOTICE', string];
