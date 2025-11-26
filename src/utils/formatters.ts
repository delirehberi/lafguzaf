/**
 * Formatter Utilities
 * Functions for formatting dates, numbers, and text
 */

/**
 * Format timestamp to relative time (e.g., "2 hours ago")
 * @param timestamp - Unix timestamp in seconds
 * @param t - Translation function
 * @returns Formatted relative time string
 */
export const formatRelativeTime = (timestamp: number, t: any): string => {
    const now = Math.floor(Date.now() / 1000);
    const diff = now - timestamp;

    if (diff < 60) {
        return t('time.now');
    }

    if (diff < 3600) {
        const minutes = Math.floor(diff / 60);
        return t('time.minutes_ago', { count: minutes });
    }

    if (diff < 86400) {
        const hours = Math.floor(diff / 3600);
        return t('time.hours_ago', { count: hours });
    }

    if (diff < 604800) {
        const days = Math.floor(diff / 86400);
        return t('time.days_ago', { count: days });
    }

    if (diff < 2592000) {
        const weeks = Math.floor(diff / 604800);
        return t('time.weeks_ago', { count: weeks });
    }

    if (diff < 31536000) {
        const months = Math.floor(diff / 2592000);
        return t('time.months_ago', { count: months });
    }

    const years = Math.floor(diff / 31536000);
    return t('time.years_ago', { count: years });
};

/**
 * Format number with K/M suffix
 * @param num - Number to format
 * @returns Formatted string
 */
export const formatNumberShort = (num: number): string => {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
};

/**
 * Truncate text with ellipsis
 * @param text - Text to truncate
 * @param maxLength - Maximum length
 * @returns Truncated text
 */
export const truncateText = (text: string, maxLength: number): string => {
    if (text.length <= maxLength) {
        return text;
    }
    return text.substring(0, maxLength) + '...';
};

/**
 * Truncate middle of public key/npub for display
 * @param key - Public key or npub
 * @param startChars - Characters to show at start
 * @param endChars - Characters to show at end
 * @returns Truncated key
 */
export const truncateKey = (
    key: string,
    startChars: number = 8,
    endChars: number = 8
): string => {
    if (key.length <= startChars + endChars) {
        return key;
    }
    return `${key.substring(0, startChars)}...${key.substring(key.length - endChars)}`;
};

/**
 * Format date to readable string
 * @param timestamp - Unix timestamp in seconds
 * @returns Formatted date string
 */
export const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString();
};
