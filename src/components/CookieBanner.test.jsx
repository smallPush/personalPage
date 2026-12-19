import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CookieBanner from './CookieBanner';
import { COOKIE_CONSENT_KEY, openCookieSettings } from '../utils/cookieConsent';

vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key) => key,
    }),
}));

describe('CookieBanner interactions', () => {
    beforeEach(() => {
        localStorage.clear();
        window.gtag = vi.fn();
    });

    const renderBanner = () =>
        render(
            <MemoryRouter>
                <CookieBanner />
            </MemoryRouter>,
        );

    it('renders the banner when there is no stored consent', () => {
        renderBanner();

        expect(screen.getByText('cookies.banner.text')).toBeInTheDocument();
        expect(screen.getByText('cookies.banner.moreInfo')).toBeInTheDocument();
        expect(screen.getByText('cookies.banner.acceptAll')).toBeInTheDocument();
        expect(screen.getByText('cookies.banner.rejectAll')).toBeInTheDocument();
        expect(screen.getByText('cookies.banner.settings')).toBeInTheDocument();
    });

    it('does not render the banner when consent is already stored', () => {
        localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({ analytics: true, ads: true }));
        renderBanner();

        expect(screen.queryByText('cookies.banner.text')).not.toBeInTheDocument();
    });

    it('accepts all cookies and hides banner', () => {
        renderBanner();

        fireEvent.click(screen.getByText('cookies.banner.acceptAll'));

        expect(localStorage.getItem(COOKIE_CONSENT_KEY)).toBe(
            JSON.stringify({ analytics: true, ads: true }),
        );
        expect(screen.queryByText('cookies.banner.text')).not.toBeInTheDocument();
    });

    it('rejects all cookies and hides banner', () => {
        renderBanner();

        fireEvent.click(screen.getByText('cookies.banner.rejectAll'));

        expect(localStorage.getItem(COOKIE_CONSENT_KEY)).toBe(
            JSON.stringify({ analytics: false, ads: false }),
        );
        expect(screen.queryByText('cookies.banner.text')).not.toBeInTheDocument();
    });

    it('opens settings modal, toggles analytics and ads, and saves preferences', () => {
        renderBanner();

        fireEvent.click(screen.getByText('cookies.banner.settings'));

        const dialog = screen.getByRole('dialog');
        expect(dialog).toHaveAttribute('aria-modal', 'true');

        fireEvent.click(screen.getByRole('checkbox', { name: 'cookies.settings.analytics.label' }));
        fireEvent.click(screen.getByRole('checkbox', { name: 'cookies.settings.ads.label' }));
        fireEvent.click(screen.getByText('cookies.settings.save'));

        expect(localStorage.getItem(COOKIE_CONSENT_KEY)).toBe(
            JSON.stringify({ analytics: true, ads: true }),
        );
        expect(screen.queryByText('cookies.banner.text')).not.toBeInTheDocument();
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('closes settings modal with Escape without saving consent', () => {
        renderBanner();

        fireEvent.click(screen.getByText('cookies.banner.settings'));
        expect(screen.getByRole('dialog')).toBeInTheDocument();

        fireEvent.keyDown(window, { key: 'Escape' });

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(localStorage.getItem(COOKIE_CONSENT_KEY)).toBeNull();
    });

    it('reopens settings modal when openCookieSettings is called after consent was saved', () => {
        localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({ analytics: true, ads: false }));
        renderBanner();

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

        act(() => {
            openCookieSettings();
        });

        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(screen.getByRole('checkbox', { name: 'cookies.settings.analytics.label' })).toBeChecked();
        expect(screen.getByRole('checkbox', { name: 'cookies.settings.ads.label' })).not.toBeChecked();

        fireEvent.click(screen.getByRole('checkbox', { name: 'cookies.settings.analytics.label' }));
        fireEvent.click(screen.getByText('cookies.settings.save'));

        expect(localStorage.getItem(COOKIE_CONSENT_KEY)).toBe(
            JSON.stringify({ analytics: false, ads: false }),
        );
    });
});
