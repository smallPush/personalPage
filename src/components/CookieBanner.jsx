import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
    getStoredConsent,
    setStoredConsent,
    OPEN_COOKIE_SETTINGS_EVENT,
} from '../utils/cookieConsent';
import { localizePath, normalizeLang } from '../utils/localePath';

function CookieSettings({ isOpen, onSave, onClose, currentConsent }) {
    const { t } = useTranslation();
    const [preferences, setPreferences] = useState(() => ({
        analytics: Boolean(currentConsent?.analytics),
        ads: Boolean(currentConsent?.ads),
    }));
    const closeButtonRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return;
        closeButtonRef.current?.focus();

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="cookie-overlay"
            onClick={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                className="cookie-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="cookie-settings-title"
            >
                <div className="cookie-dialog__header">
                    <h2 id="cookie-settings-title">{t('cookies.settings.title')}</h2>
                    <button
                        ref={closeButtonRef}
                        type="button"
                        className="cookie-dialog__close"
                        aria-label={t('cookies.settings.close')}
                        onClick={onClose}
                    >
                        <span aria-hidden="true">×</span>
                    </button>
                </div>
                <p>{t('cookies.settings.description')}</p>
                <div className="cookie-setting">
                    <label>
                        {t('cookies.settings.necessary.label')}
                        <input type="checkbox" checked disabled />
                    </label>
                    <p>{t('cookies.settings.necessary.desc')}</p>
                </div>
                <div className="cookie-setting">
                    <label>
                        {t('cookies.settings.analytics.label')}
                        <input
                            type="checkbox"
                            checked={preferences.analytics}
                            onChange={(event) => {
                                const analytics = event.target.checked;
                                setPreferences((previous) => ({ ...previous, analytics }));
                            }}
                        />
                    </label>
                    <p>{t('cookies.settings.analytics.desc')}</p>
                </div>
                <div className="cookie-setting">
                    <label>
                        {t('cookies.settings.ads.label')}
                        <input
                            type="checkbox"
                            checked={preferences.ads}
                            onChange={(event) => {
                                const ads = event.target.checked;
                                setPreferences((previous) => ({ ...previous, ads }));
                            }}
                        />
                    </label>
                    <p>{t('cookies.settings.ads.desc')}</p>
                </div>
                <div className="cookie-actions">
                    <button
                        type="button"
                        className="editorial-button editorial-button--outline"
                        onClick={onClose}
                    >
                        {t('cookies.settings.close')}
                    </button>
                    <button
                        type="button"
                        className="editorial-button editorial-button--primary"
                        onClick={() => onSave(preferences)}
                    >
                        {t('cookies.settings.save')}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function CookieBanner() {
    const { t, i18n } = useTranslation();
    const lang = normalizeLang(i18n?.language);
    const [isVisible, setIsVisible] = useState(() => !getStoredConsent());
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalSession, setModalSession] = useState(0);

    useEffect(() => {
        const handleOpenSettings = () => {
            setModalSession((value) => value + 1);
            setIsModalOpen(true);
        };
        window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
        return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
    }, []);

    function saveConsent(consent) {
        setStoredConsent(consent);
        setIsModalOpen(false);
        setIsVisible(false);
    }

    function openSettings() {
        setModalSession((value) => value + 1);
        setIsModalOpen(true);
    }

    if (!isVisible && !isModalOpen) return null;

    return (
        <>
            {isVisible && (
                <div className="cookie-banner">
                    <p className="mb-0">
                        {t('cookies.banner.text')}{' '}
                        <Link to={localizePath('/cookies', lang)}>{t('cookies.banner.moreInfo')}</Link>
                    </p>
                    <div className="cookie-actions">
                        <button type="button" className="editorial-button editorial-button--text" onClick={openSettings}>
                            {t('cookies.banner.settings')}
                        </button>
                        <button
                            type="button"
                            className="editorial-button editorial-button--outline"
                            onClick={() => saveConsent({ analytics: false, ads: false })}
                        >
                            {t('cookies.banner.rejectAll')}
                        </button>
                        <button
                            type="button"
                            className="editorial-button editorial-button--primary"
                            onClick={() => saveConsent({ analytics: true, ads: true })}
                        >
                            {t('cookies.banner.acceptAll')}
                        </button>
                    </div>
                </div>
            )}
            <CookieSettings
                key={modalSession}
                isOpen={isModalOpen}
                onSave={saveConsent}
                onClose={() => setIsModalOpen(false)}
                currentConsent={getStoredConsent()}
            />
        </>
    );
}
