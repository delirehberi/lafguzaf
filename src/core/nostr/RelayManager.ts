/**
 * Relay Manager
 * Manages WebSocket connections to multiple Nostr relays
 * Handles connection lifecycle, message routing, and subscriptions
 */

import { RelayStatus, RelayInfo, NostrEvent, RelayMessage } from '../../types/nostr';

/**
 * Default Nostr relays
 */
export const DEFAULT_RELAYS = [
    'wss://relay.primal.net',
    'wss://relay.damus.io',
    'wss://relay.emre.xyz',
];

/**
 * Relay connection wrapper
 */
class RelayConnection {
    public url: string;
    public status: RelayStatus = RelayStatus.Disconnected;
    private ws: WebSocket | null = null;
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 5;
    private reconnectDelay = 1000;
    private messageHandlers: Map<string, (event: NostrEvent) => void> = new Map();
    private eoseHandlers: Map<string, () => void> = new Map();

    constructor(url: string) {
        this.url = url;
    }

    /**
     * Connect to relay
     */
    public async connect(): Promise<void> {
        if (this.status === RelayStatus.Connected || this.status === RelayStatus.Connecting) {
            return;
        }

        this.status = RelayStatus.Connecting;

        return new Promise((resolve, reject) => {
            try {
                this.ws = new WebSocket(this.url);

                this.ws.onopen = () => {
                    this.status = RelayStatus.Connected;
                    this.reconnectAttempts = 0;
                    console.log(`Connected to relay: ${this.url}`);
                    resolve();
                };

                this.ws.onerror = (error) => {
                    console.error(`Relay error (${this.url}):`, error);
                    this.status = RelayStatus.Error;
                    reject(error);
                };

                this.ws.onclose = () => {
                    this.status = RelayStatus.Disconnected;
                    console.log(`Disconnected from relay: ${this.url}`);
                    this.attemptReconnect();
                };

                this.ws.onmessage = (message) => {
                    this.handleMessage(message.data);
                };
            } catch (error) {
                this.status = RelayStatus.Error;
                reject(error);
            }
        });
    }

    /**
     * Disconnect from relay
     */
    public disconnect(): void {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
        this.status = RelayStatus.Disconnected;
    }

    /**
     * Send message to relay
     */
    public send(message: any): void {
        if (this.ws && this.status === RelayStatus.Connected) {
            this.ws.send(JSON.stringify(message));
        } else {
            console.warn(`Cannot send message, relay not connected: ${this.url}`);
        }
    }

    /**
     * Subscribe to events
     */
    public subscribe(
        subscriptionId: string,
        filters: any[],
        onEvent: (event: NostrEvent) => void,
        onEose?: () => void
    ): void {
        this.messageHandlers.set(subscriptionId, onEvent);
        if (onEose) {
            this.eoseHandlers.set(subscriptionId, onEose);
        }
        this.send(['REQ', subscriptionId, ...filters]);
    }

    /**
     * Unsubscribe from events
     */
    public unsubscribe(subscriptionId: string): void {
        this.messageHandlers.delete(subscriptionId);
        this.eoseHandlers.delete(subscriptionId);
        this.send(['CLOSE', subscriptionId]);
    }

    /**
     * Handle incoming relay messages
     */
    private handleMessage(data: string): void {
        try {
            const message: RelayMessage = JSON.parse(data);
            const [type, ...rest] = message;

            switch (type) {
                case 'EVENT': {
                    const [subscriptionId, event] = rest as [string, NostrEvent];
                    const handler = this.messageHandlers.get(subscriptionId);
                    if (handler) {
                        handler(event);
                    }
                    break;
                }
                case 'EOSE': {
                    const [subscriptionId] = rest as [string];
                    const handler = this.eoseHandlers.get(subscriptionId);
                    if (handler) {
                        handler();
                    }
                    break;
                }
                case 'OK': {
                    const [eventId, success, message] = rest as [string, boolean, string];
                    if (success) {
                        console.log(`Event ${eventId} accepted by ${this.url}`);
                    } else {
                        console.warn(`Event ${eventId} rejected by ${this.url}: ${message}`);
                    }
                    break;
                }
                case 'NOTICE': {
                    const [message] = rest as [string];
                    console.log(`Notice from ${this.url}: ${message}`);
                    break;
                }
            }
        } catch (error) {
            console.error('Failed to parse relay message:', error);
        }
    }

    /**
     * Attempt to reconnect
     */
    private attemptReconnect(): void {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.log(`Max reconnect attempts reached for ${this.url}`);
            return;
        }

        this.reconnectAttempts++;
        const delay = this.reconnectDelay * this.reconnectAttempts;

        console.log(`Reconnecting to ${this.url} in ${delay}ms (attempt ${this.reconnectAttempts})`);

        setTimeout(() => {
            this.connect().catch((error) => {
                console.error(`Reconnection failed for ${this.url}:`, error);
            });
        }, delay);
    }
}

/**
 * Relay Manager - Singleton
 * Manages connections to multiple relays
 */
class RelayManager {
    private static instance: RelayManager;
    private relays: Map<string, RelayConnection> = new Map();

    private constructor() { }

    /**
     * Get singleton instance
     */
    public static getInstance(): RelayManager {
        if (!RelayManager.instance) {
            RelayManager.instance = new RelayManager();
        }
        return RelayManager.instance;
    }

    /**
     * Initialize with relay URLs
     */
    public async initialize(relayUrls: string[] = DEFAULT_RELAYS): Promise<void> {
        // Disconnect existing relays
        this.disconnect();

        // Create new connections
        const connections = relayUrls.map(async (url) => {
            const relay = new RelayConnection(url);
            this.relays.set(url, relay);
            try {
                await relay.connect();
            } catch (error) {
                console.error(`Failed to connect to ${url}:`, error);
            }
        });

        await Promise.allSettled(connections);
    }

    /**
     * Get relay information
     */
    public getRelayInfo(): RelayInfo[] {
        return Array.from(this.relays.entries()).map(([url, relay]) => ({
            url,
            status: relay.status,
        }));
    }

    /**
     * Add a new relay
     */
    public async addRelay(url: string): Promise<void> {
        if (this.relays.has(url)) {
            console.log(`Relay already exists: ${url}`);
            return;
        }

        const relay = new RelayConnection(url);
        this.relays.set(url, relay);
        await relay.connect();
    }

    /**
     * Remove a relay
     */
    public removeRelay(url: string): void {
        const relay = this.relays.get(url);
        if (relay) {
            relay.disconnect();
            this.relays.delete(url);
        }
    }

    /**
     * Publish event to all connected relays
     */
    public publish(event: NostrEvent): void {
        this.relays.forEach((relay) => {
            if (relay.status === RelayStatus.Connected) {
                relay.send(['EVENT', event]);
            }
        });
    }

    /**
     * Subscribe to events from all relays
     */
    public subscribe(
        subscriptionId: string,
        filters: any[],
        onEvent: (event: NostrEvent) => void,
        onEose?: () => void
    ): void {
        this.relays.forEach((relay) => {
            if (relay.status === RelayStatus.Connected) {
                relay.subscribe(subscriptionId, filters, onEvent, onEose);
            }
        });
    }

    /**
     * Unsubscribe from all relays
     */
    public unsubscribe(subscriptionId: string): void {
        this.relays.forEach((relay) => {
            relay.unsubscribe(subscriptionId);
        });
    }

    /**
     * Disconnect all relays
     */
    public disconnect(): void {
        this.relays.forEach((relay) => relay.disconnect());
        this.relays.clear();
    }

    /**
     * Get connected relays count
     */
    public getConnectedCount(): number {
        let count = 0;
        this.relays.forEach((relay) => {
            if (relay.status === RelayStatus.Connected) {
                count++;
            }
        });
        return count;
    }

    /**
     * Wait for at least one relay to connect
     */
    public async ensureConnection(timeoutMs: number = 5000): Promise<boolean> {
        if (this.getConnectedCount() > 0) return true;

        console.log('RelayManager: Waiting for connections...');
        return new Promise((resolve) => {
            const start = Date.now();
            const interval = setInterval(() => {
                if (this.getConnectedCount() > 0) {
                    console.log('RelayManager: Connection established');
                    clearInterval(interval);
                    resolve(true);
                }
                if (Date.now() - start > timeoutMs) {
                    console.warn('RelayManager: Connection wait timed out');
                    clearInterval(interval);
                    resolve(false);
                }
            }, 100);
        });
    }
}

export default RelayManager;
