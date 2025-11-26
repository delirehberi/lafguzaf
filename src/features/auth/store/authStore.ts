/**
 * Authentication Store
 * Manages authentication state using Zustand
 */

import { create } from 'zustand';
import { KeyPair } from '@core/nostr/KeyManager';
import {
    saveCredentials,
    getCredentials,
    clearAll,
    clearCredentials,
    isLoggedIn
} from '@core/storage/SecureStorage';

/**
 * Authentication state
 */
interface AuthState {
    // State
    isAuthenticated: boolean;
    isLoading: boolean;
    publicKey: string | null;
    npub: string | null;

    // Actions
    login: (keyPair: KeyPair) => Promise<void>;
    logout: () => Promise<void>;
    checkAuth: () => Promise<void>;
    initialize: () => Promise<void>;
}

/**
 * Authentication store
 */
export const useAuthStore = create<AuthState>((set) => ({
    isAuthenticated: false,
    isLoading: true,
    publicKey: null,
    npub: null,

    /**
     * Login with keypair
     */
    login: async (keyPair: KeyPair) => {
        try {
            // Save credentials to secure storage
            await saveCredentials(
                keyPair.privateKey,
                keyPair.publicKey,
                keyPair.nsec,
                keyPair.npub
            );

            set({
                isAuthenticated: true,
                publicKey: keyPair.publicKey,
                npub: keyPair.npub,
            });
        } catch (error) {
            console.error('Login failed:', error);
            throw error;
        }
    },

    /**
     * Logout and clear data
     */
    logout: async () => {
        try {
            await clearCredentials();
        } catch (error) {
            console.error('Logout cleanup failed, but proceeding with state reset:', error);
        } finally {
            set({
                isAuthenticated: false,
                publicKey: null,
                npub: null,
            });
        }
    },

    /**
     * Check if user is authenticated
     */
    checkAuth: async () => {
        try {
            const loggedIn = await isLoggedIn();

            if (loggedIn) {
                const credentials = await getCredentials();
                set({
                    isAuthenticated: true,
                    publicKey: credentials.publicKey,
                    npub: credentials.npub,
                    isLoading: false,
                });
            } else {
                set({
                    isAuthenticated: false,
                    publicKey: null,
                    npub: null,
                    isLoading: false,
                });
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            set({
                isAuthenticated: false,
                isLoading: false,
            });
        }
    },

    /**
     * Initialize auth state on app start
     */
    initialize: async () => {
        set({ isLoading: true });
        await useAuthStore.getState().checkAuth();
    },
}));
