/**
 * Settings Store
 * Manages app settings using Zustand
 */

import { create } from 'zustand';
import { RelayInfo } from '../../../types/nostr';
import { DEFAULT_RELAYS } from '../../../core/nostr/RelayManager';

/**
 * Settings state
 */
interface SettingsState {
    // State
    relays: string[];
    relayInfo: RelayInfo[];

    // Actions
    setRelays: (relays: string[]) => void;
    addRelay: (relay: string) => void;
    removeRelay: (relay: string) => void;
    setRelayInfo: (info: RelayInfo[]) => void;
    reset: () => void;
}

/**
 * Settings store
 */
export const useSettingsStore = create<SettingsState>((set) => ({
    relays: DEFAULT_RELAYS,
    relayInfo: [],

    setRelays: (relays) => set({ relays }),

    addRelay: (relay) =>
        set((state) => ({
            relays: [...state.relays, relay],
        })),

    removeRelay: (relay) =>
        set((state) => ({
            relays: state.relays.filter((r) => r !== relay),
        })),

    setRelayInfo: (info) => set({ relayInfo: info }),

    reset: () =>
        set({
            relays: DEFAULT_RELAYS,
            relayInfo: [],
        }),
}));
