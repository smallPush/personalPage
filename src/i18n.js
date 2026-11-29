import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import { translationOptions } from './translations';

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init(translationOptions);

i18n.on('languageChanged', (lng) => {
    document.documentElement.lang = lng;
});

// Set initial language
if (i18n.language) {
    document.documentElement.lang = i18n.language;
}

export default i18n;
