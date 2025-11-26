/**
 * Secure Storage Service
 * Wrapper around expo-secure-store for encrypted key-value storage
 * Used for storing sensitive data like private keys
 */

import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Storage keys used in the app
 */
export const StorageKeys = {
    PRIVATE_KEY: 'nostr_private_key',
    PUBLIC_KEY: 'nostr_public_key',
    NSEC: 'nostr_nsec',
    NPUB: 'nostr_npub',
    RELAYS: 'nostr_relays',
    THEME: 'app_theme',
    LANGUAGE: 'app_language',
} as const;

/**
 * Save data to secure storage
 * @param key - Storage key
 * @param value - Value to store
 */
export const saveSecure = async (key: string, value: string): Promise<void> => {
    try {
        if (Platform.OS === 'web') {
            // Fallback to localStorage for web
            localStorage.setItem(key, value);
        } else {
            await SecureStore.setItemAsync(key, value);
        }
    } catch (error) {
        console.error('Failed to save to secure storage:', error);
        throw new Error('Failed to save data securely');
    }
};

/**
 * Retrieve data from secure storage
 * @param key - Storage key
 * @returns Stored value or null
 */
export const getSecure = async (key: string): Promise<string | null> => {
    try {
        if (Platform.OS === 'web') {
            // Fallback to localStorage for web
            return localStorage.getItem(key);
        } else {
            return await SecureStore.getItemAsync(key);
        }
    } catch (error) {
        console.error('Failed to read from secure storage:', error);
        return null;
    }
};

/**
 * Delete data from secure storage
 * @param key - Storage key
 */
export const deleteSecure = async (key: string): Promise<void> => {
    try {
        if (Platform.OS === 'web') {
            localStorage.removeItem(key);
        } else {
            await SecureStore.deleteItemAsync(key).catch((err) => {
                console.warn(`Failed to delete item ${key}, it might not exist:`, err);
            });
        }
    } catch (error) {
        console.error('Failed to delete from secure storage:', error);
        // Don't throw, just log
    }
};

/**
 * Clear all app data from secure storage
 */
export const clearAll = async (): Promise<void> => {
    try {
        const keys = Object.values(StorageKeys);

        if (Platform.OS === 'web') {
            keys.forEach((key) => localStorage.removeItem(key));
        } else {
            await Promise.all(keys.map((key) => deleteSecure(key)));
        }
    } catch (error) {
        console.error('Failed to clear secure storage:', error);
        throw new Error('Failed to clear data');
    }
};

/**
 * Clear user credentials only
 */
export const clearCredentials = async (): Promise<void> => {
    await Promise.all([
        deleteSecure(StorageKeys.PRIVATE_KEY),
        deleteSecure(StorageKeys.PUBLIC_KEY),
        deleteSecure(StorageKeys.NSEC),
        deleteSecure(StorageKeys.NPUB),
    ]);
};

/**
 * Save user credentials (keypair)
 */
export const saveCredentials = async (
    privateKey: string,
    publicKey: string,
    nsec: string,
    npub: string
): Promise<void> => {
    await Promise.all([
        saveSecure(StorageKeys.PRIVATE_KEY, privateKey),
        saveSecure(StorageKeys.PUBLIC_KEY, publicKey),
        saveSecure(StorageKeys.NSEC, nsec),
        saveSecure(StorageKeys.NPUB, npub),
    ]);
};

/**
 * Get user credentials
 */
export const getCredentials = async (): Promise<{
    privateKey: string | null;
    publicKey: string | null;
    nsec: string | null;
    npub: string | null;
}> => {
    const [privateKey, publicKey, nsec, npub] = await Promise.all([
        getSecure(StorageKeys.PRIVATE_KEY),
        getSecure(StorageKeys.PUBLIC_KEY),
        getSecure(StorageKeys.NSEC),
        getSecure(StorageKeys.NPUB),
    ]);

    return { privateKey, publicKey, nsec, npub };
};

/**
 * Check if user is logged in
 */
export const isLoggedIn = async (): Promise<boolean> => {
    const privateKey = await getSecure(StorageKeys.PRIVATE_KEY);
    return privateKey !== null;
};
