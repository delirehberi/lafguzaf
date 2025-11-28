/**
 * Key Manager
 * Handles Nostr keypair generation, validation, and format conversion
 * Supports both hex and bech32 (nsec/npub) formats
 */

import * as nostrTools from 'nostr-tools';
import { bytesToHex } from '@noble/hashes/utils';

/**
 * Keypair structure
 */
export interface KeyPair {
    privateKey: string; // hex format
    publicKey: string;  // hex format
    nsec: string;       // bech32 encoded private key
    npub: string;       // bech32 encoded public key
}

/**
 * Generate a new Nostr keypair
 * @returns KeyPair with both hex and bech32 formats
 */
export const generateKeyPair = (): KeyPair => {
    // Generate secret key (returns Uint8Array)
    const secretKey = nostrTools.generateSecretKey();
    const privateKey = bytesToHex(secretKey);

    // Get public key from secret key
    const publicKey = nostrTools.getPublicKey(secretKey);

    const nsec = nostrTools.nip19.nsecEncode(secretKey);
    const npub = nostrTools.nip19.npubEncode(publicKey);

    return {
        privateKey,
        publicKey,
        nsec,
        npub,
    };
};

/**
 * Decode nsec (private key) to hex format
 * @param nsec - bech32 encoded private key
 * @returns Hex private key
 * @throws Error if nsec is invalid
 */
export const decodeNsec = (nsec: string): string => {
    try {
        const { type, data } = nostrTools.nip19.decode(nsec);

        if (type !== 'nsec') {
            throw new Error('Invalid nsec format');
        }

        return bytesToHex(data as Uint8Array);
    } catch (error) {
        throw new Error('Failed to decode nsec: ' + (error as Error).message);
    }
};

/**
 * Decode npub (public key) to hex format
 * @param npub - bech32 encoded public key
 * @returns Hex public key
 * @throws Error if npub is invalid
 */
export const decodeNpub = (npub: string): string => {
    try {
        const { type, data } = nostrTools.nip19.decode(npub);

        if (type !== 'npub') {
            throw new Error('Invalid npub format');
        }

        return data as string;
    } catch (error) {
        throw new Error('Failed to decode npub: ' + (error as Error).message);
    }
};

/**
 * Encode hex private key to nsec
 * @param privateKey - Hex private key
 * @returns nsec encoded private key
 */
export const encodeNsec = (privateKey: string): string => {
    const bytes = new Uint8Array(privateKey.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
    return nostrTools.nip19.nsecEncode(bytes);
};

/**
 * Encode hex public key to npub
 * @param publicKey - Hex public key
 * @returns npub encoded public key
 */
export const encodeNpub = (publicKey: string): string => {
    return nostrTools.nip19.npubEncode(publicKey);
};

/**
 * Get public key from private key (supports both hex and nsec)
 * @param privateKey - Private key in hex or nsec format
 * @returns Public key in hex format
 */
export const getPublicKeyFromPrivate = (privateKey: string): string => {
    let hexPrivateKey = privateKey;

    // Decode if nsec format
    if (privateKey.startsWith('nsec1')) {
        hexPrivateKey = decodeNsec(privateKey);
    }

    // Convert hex to Uint8Array for nostr-tools v2
    const bytes = new Uint8Array(hexPrivateKey.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
    return nostrTools.getPublicKey(bytes);
};

/**
 * Validate private key format (hex or nsec)
 * @param privateKey - Private key to validate
 * @returns true if valid
 */
export const validatePrivateKey = (privateKey: string): boolean => {
    try {
        if (privateKey.startsWith('nsec1')) {
            decodeNsec(privateKey);
            return true;
        }

        // Validate hex format (64 characters, hexadecimal)
        if (privateKey.length === 64 && /^[0-9a-f]+$/i.test(privateKey)) {
            return true;
        }

        return false;
    } catch {
        return false;
    }
};

/**
 * Validate public key format (hex or npub)
 * @param publicKey - Public key to validate
 * @returns true if valid
 */
export const validatePublicKey = (publicKey: string): boolean => {
    try {
        if (publicKey.startsWith('npub1')) {
            decodeNpub(publicKey);
            return true;
        }

        // Validate hex format (64 characters, hexadecimal)
        if (publicKey.length === 64 && /^[0-9a-f]+$/i.test(publicKey)) {
            return true;
        }

        return false;
    } catch {
        return false;
    }
};

/**
 * Get full keypair from private key
 * @param privateKey - Private key in hex or nsec format
 * @returns Complete KeyPair
 */
export const getKeyPairFromPrivate = (privateKey: string): KeyPair => {
    let hexPrivateKey = privateKey;

    // Decode if nsec format
    if (privateKey.startsWith('nsec1')) {
        hexPrivateKey = decodeNsec(privateKey);
    }

    // Convert hex to Uint8Array for nostr-tools v2
    const bytes = new Uint8Array(hexPrivateKey.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
    const publicKey = nostrTools.getPublicKey(bytes);
    const nsec = nostrTools.nip19.nsecEncode(bytes);
    const npub = nostrTools.nip19.npubEncode(publicKey);

    return {
        privateKey: hexPrivateKey,
        publicKey,
        nsec,
        npub,
    };
};

/**
 * Sign an event
 * @param event - Unsigned Nostr event
 * @param privateKey - Private key in hex or nsec format
 * @returns Signed event
 */
export const signEvent = (event: any, privateKey: string): any => {
    let hexPrivateKey = privateKey;

    // Decode if nsec format
    if (privateKey.startsWith('nsec1')) {
        hexPrivateKey = decodeNsec(privateKey);
    }

    // Convert hex to Uint8Array
    const bytes = new Uint8Array(hexPrivateKey.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));

    return nostrTools.finalizeEvent(event, bytes);
};
