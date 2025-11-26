/**
 * Validation Utilities
 * Input validation functions
 */

/**
 * Validate URL format
 * @param url - URL string to validate
 * @returns true if valid
 */
export const isValidUrl = (url: string): boolean => {
    try {
        new URL(url);
        return true;
    } catch {
        return false;
    }
};

/**
 * Validate WebSocket URL
 * @param url - WebSocket URL to validate
 * @returns true if valid
 */
export const isValidWebSocketUrl = (url: string): boolean => {
    return url.startsWith('wss://') || url.startsWith('ws://');
};

/**
 * Validate email format
 * @param email - Email string to validate
 * @returns true if valid
 */
export const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Validate hex string
 * @param hex - Hex string to validate
 * @param length - Expected length (optional)
 * @returns true if valid
 */
export const isValidHex = (hex: string, length?: number): boolean => {
    const hexRegex = /^[0-9a-f]+$/i;
    if (length && hex.length !== length) {
        return false;
    }
    return hexRegex.test(hex);
};

/**
 * Validate minimum text length
 * @param text - Text to validate
 * @param minLength - Minimum length
 * @returns true if valid
 */
export const isValidMinLength = (text: string, minLength: number): boolean => {
    return text.trim().length >= minLength;
};

/**
 * Validate maximum text length
 * @param text - Text to validate
 * @param maxLength - Maximum length
 * @returns true if valid
 */
export const isValidMaxLength = (text: string, maxLength: number): boolean => {
    return text.length <= maxLength;
};
