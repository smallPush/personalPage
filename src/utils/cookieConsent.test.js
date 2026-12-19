import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
    initializeConsent,
    updateGtagConsent,
    getStoredConsent,
    setStoredConsent,
    loadGoogleAnalytics,
    COOKIE_CONSENT_KEY,
} from './cookieConsent';

describe('cookieConsent', () => {
    beforeEach(() => {
        localStorage.clear();
        document.head.querySelectorAll('script[data-ga-id]').forEach((el) => el.remove());
        window.gtag = vi.fn();
        delete window.dataLayer;
        vi.unstubAllEnvs();
    });

    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllEnvs();
    });

    describe('getStoredConsent', () => {
        it('returns null when nothing is stored', () => {
            expect(getStoredConsent()).toBeNull();
        });

        it('returns parsed consent when stored', () => {
            const consent = { analytics: true, ads: false };
            localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(consent));
            expect(getStoredConsent()).toEqual(consent);
        });

        it('returns null if stored consent is invalid JSON', () => {
            localStorage.setItem(COOKIE_CONSENT_KEY, '{invalid');
            expect(getStoredConsent()).toBeNull();
        });

        it('returns null if stored consent is not a plain object', () => {
            localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(['analytics']));
            expect(getStoredConsent()).toBeNull();
        });

        it('returns null if localStorage throws', () => {
            vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
                throw new Error('SecurityError');
            });
            expect(getStoredConsent()).toBeNull();
        });
    });

    describe('setStoredConsent', () => {
        it('stores stringified consent and updates gtag', () => {
            const consent = { analytics: false, ads: true };
            setStoredConsent(consent);

            expect(localStorage.getItem(COOKIE_CONSENT_KEY)).toBe(JSON.stringify(consent));
            expect(window.gtag).toHaveBeenCalledWith('consent', 'update', {
                analytics_storage: 'denied',
                ad_storage: 'granted',
                ad_user_data: 'granted',
                ad_personalization: 'granted',
            });
        });

        it('does not throw if localStorage.setItem fails', () => {
            vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
                throw new Error('QuotaExceededError');
            });
            expect(() => setStoredConsent({ analytics: true, ads: false })).not.toThrow();
            expect(window.gtag).toHaveBeenCalledWith('consent', 'update', {
                analytics_storage: 'granted',
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
            });
        });
    });

    describe('loadGoogleAnalytics', () => {
        it('does not inject GA4 script when measurement ID is missing or invalid', () => {
            vi.stubEnv('VITE_GA_MEASUREMENT_ID', '%VITE_GA_MEASUREMENT_ID%');
            expect(loadGoogleAnalytics()).toBe(false);
            expect(document.head.querySelector('script[data-ga-id]')).toBeNull();
        });

        it('injects GA4 script once when measurement ID is valid', () => {
            vi.stubEnv('VITE_GA_MEASUREMENT_ID', 'G-TEST1234');
            expect(loadGoogleAnalytics()).toBe(true);
            expect(loadGoogleAnalytics()).toBe(true);
            const scripts = document.head.querySelectorAll('script[data-ga-id="G-TEST1234"]');
            expect(scripts).toHaveLength(1);
            expect(scripts[0].getAttribute('src')).toBe('https://www.googletagmanager.com/gtag/js?id=G-TEST1234');
        });
    });

    describe('updateGtagConsent', () => {
        it('does nothing if window.gtag is not a function and no GA ID configured', () => {
            delete window.gtag;
            expect(() => updateGtagConsent({ analytics: true, ads: true })).not.toThrow();
        });

        it('loads GA4 only when analytics or ads consent is granted', () => {
            vi.stubEnv('VITE_GA_MEASUREMENT_ID', 'G-TEST1234');
            updateGtagConsent({ analytics: false, ads: false });
            expect(document.head.querySelector('script[data-ga-id]')).toBeNull();

            updateGtagConsent({ analytics: true, ads: false });
            expect(document.head.querySelector('script[data-ga-id="G-TEST1234"]')).not.toBeNull();
        });

        it('calls gtag with granted when analytics and ads are true', () => {
            updateGtagConsent({ analytics: true, ads: true });
            expect(window.gtag).toHaveBeenCalledWith('consent', 'update', {
                analytics_storage: 'granted',
                ad_storage: 'granted',
                ad_user_data: 'granted',
                ad_personalization: 'granted',
            });
        });

        it('calls gtag with denied when analytics and ads are false', () => {
            updateGtagConsent({ analytics: false, ads: false });
            expect(window.gtag).toHaveBeenCalledWith('consent', 'update', {
                analytics_storage: 'denied',
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
            });
        });

        it('calls gtag with mixed values', () => {
            updateGtagConsent({ analytics: true, ads: false });
            expect(window.gtag).toHaveBeenCalledWith('consent', 'update', {
                analytics_storage: 'granted',
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
            });
        });
    });

    describe('initializeConsent', () => {
        it('does nothing if no consent is stored', () => {
            initializeConsent();
            expect(window.gtag).not.toHaveBeenCalled();
        });

        it('updates gtag if consent is stored', () => {
            const consent = { analytics: true, ads: true };
            localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(consent));

            initializeConsent();

            expect(window.gtag).toHaveBeenCalledWith('consent', 'update', {
                analytics_storage: 'granted',
                ad_storage: 'granted',
                ad_user_data: 'granted',
                ad_personalization: 'granted',
            });
        });
    });
});
