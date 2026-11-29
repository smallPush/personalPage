import en from './locales/en.json';
import es from './locales/es.json';
import ca from './locales/ca.json';

export const translationOptions = {
    resources: {
        en: { translation: en },
        es: { translation: es },
        ca: { translation: ca },
    },
    fallbackLng: 'es',
    interpolation: { escapeValue: false },
};
