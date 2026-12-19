export const COOKIE_CONSENT_KEY = 'cookie-consent-preferences';
export const OPEN_COOKIE_SETTINGS_EVENT = 'open-cookie-settings';

const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;

function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export const getStoredConsent = () => {
    try {
        const stored = localStorage.getItem(COOKIE_CONSENT_KEY);
        if (!stored) return null;
        const parsed = JSON.parse(stored);
        return isPlainObject(parsed) ? parsed : null;
    } catch {
        return null;
    }
};

export const openCookieSettings = () => {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
};

export const loadGoogleAnalytics = () => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return false;

    const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim();
    if (!GA_ID_PATTERN.test(gaId || '')) return false;

    if (document.querySelector('script[data-ga-id]')) {
        return true;
    }

    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
        window.gtag = function gtag() {
            window.dataLayer.push(arguments);
        };
    }

    window.gtag('consent', 'default', {
        'analytics_storage': 'denied',
        'ad_storage': 'denied',
        'ad_user_data': 'denied',
        'ad_personalization': 'denied',
        'personalization_storage': 'denied',
        'functionality_storage': 'denied',
        'security_storage': 'granted',
    });

    window.gtag('js', new Date());

    let pageLocation = window.location.href;
    try {
        const analyticsPageUrl = new URL(window.location.href);
        analyticsPageUrl.searchParams.delete('cid');
        analyticsPageUrl.searchParams.delete('cs');
        pageLocation = analyticsPageUrl.href;
    } catch {
        // Keep raw href when URL parsing is unavailable.
    }

    window.gtag('config', gaId, { page_location: pageLocation });

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
    script.setAttribute('data-ga-id', gaId);
    document.head.appendChild(script);

    return true;
};

export const updateGtagConsent = (consent) => {
    if (!consent) return;

    if (consent.analytics || consent.ads) {
        loadGoogleAnalytics();
    }

    if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;

    window.gtag('consent', 'update', {
        'analytics_storage': consent.analytics ? 'granted' : 'denied',
        'ad_storage': consent.ads ? 'granted' : 'denied',
        'ad_user_data': consent.ads ? 'granted' : 'denied',
        'ad_personalization': consent.ads ? 'granted' : 'denied',
    });
};

export const setStoredConsent = (consent) => {
    try {
        localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(consent));
    } catch {
        // Still apply runtime consent preferences when storage is unavailable.
    }
    updateGtagConsent(consent);
};

export const initializeConsent = () => {
    const consent = getStoredConsent();
    if (consent) {
        updateGtagConsent(consent);
    }
};
