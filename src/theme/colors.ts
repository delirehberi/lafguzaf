/**
 * Theme Colors
 * Defines color palettes for light and dark themes
 */

export const lightColors = {
    // Primary brand colors
    primary: '#8B5CF6',      // Purple
    primaryDark: '#7C3AED',
    primaryLight: '#A78BFA',

    // Background colors
    background: '#FFFFFF',
    backgroundSecondary: '#F9FAFB',
    surface: '#FFFFFF',

    // Text colors
    text: '#111827',
    textSecondary: '#6B7280',
    textTertiary: '#9CA3AF',

    // Border and divider
    border: '#E5E7EB',
    divider: '#F3F4F6',

    // Status colors
    success: '#10B981',
    error: '#EF4444',
    warning: '#F59E0B',
    info: '#3B82F6',

    // Interactive elements
    link: '#8B5CF6',
    placeholder: '#D1D5DB',

    // Card and elevation
    card: '#FFFFFF',
    elevation: 'rgba(0, 0, 0, 0.05)',
};

export const darkColors = {
    // Primary brand colors
    primary: '#A78BFA',
    primaryDark: '#9333EA',
    primaryLight: '#C4B5FD',

    // Background colors
    background: '#0F172A',
    backgroundSecondary: '#1E293B',
    surface: '#1E293B',

    // Text colors
    text: '#F1F5F9',
    textSecondary: '#CBD5E1',
    textTertiary: '#94A3B8',

    // Border and divider
    border: '#334155',
    divider: '#1E293B',

    // Status colors
    success: '#34D399',
    error: '#F87171',
    warning: '#FBBF24',
    info: '#60A5FA',

    // Interactive elements
    link: '#A78BFA',
    placeholder: '#475569',

    // Card and elevation
    card: '#1E293B',
    elevation: 'rgba(0, 0, 0, 0.3)',
};

export type Colors = typeof lightColors;
