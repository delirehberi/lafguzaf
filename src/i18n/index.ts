/**
 * i18n Configuration
 * Internationalization setup with i18next
 * Default language: Turkish
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getSecure, saveSecure, StorageKeys } from '@core/storage/SecureStorage';
import tr from './locales/tr.json';
import en from './locales/en.json';

/**
 * Available language resources
 */
const resources = {
    tr: { translation: tr },
    en: { translation: en },
};

/**
 * Initialize i18n
 */
const initI18n = async () => {
    // Load saved language or use Turkish as default
    const savedLanguage = await getSecure(StorageKeys.LANGUAGE);
    const defaultLanguage = savedLanguage || 'tr';

    i18n
        .use(initReactI18next)
        .init({
            resources,
            lng: defaultLanguage,
            fallbackLng: 'tr',
            interpolation: {
                escapeValue: false,
            },
            compatibilityJSON: 'v3',
        });
};

/**
 * Change language and persist preference
 * @param language - Language code ('tr' or 'en')
 */
export const changeLanguage = async (language: string) => {
    await i18n.changeLanguage(language);
    await saveSecure(StorageKeys.LANGUAGE, language);
};

/**
 * Get current language
 */
export const getCurrentLanguage = (): string => {
    return i18n.language;
};

// Initialize i18n
initI18n();

export default i18n;
