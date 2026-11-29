import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getStoredConsent, setStoredConsent } from '../utils/cookieConsent';

function CookieSettings({ isOpen, onSave, currentConsent }) {
    const { t } = useTranslation();
    const [preferences, setPreferences] = useState(currentConsent || { analytics: false, ads: false });

    if (!isOpen) return null;

    return (
        <div className="cookie-overlay">
            <div className="cookie-dialog" role="dialog" aria-labelledby="cookie-settings-title">
                <h2 id="cookie-settings-title">{t('cookies.settings.title')}</h2>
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
                <div className="cookie-actions">
                    <button type="button" className="editorial-button editorial-button--primary" onClick={() => onSave(preferences)}>
                        {t('cookies.settings.save')}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function CookieBanner() {
    const { t } = useTranslation();
    const [isVisible, setIsVisible] = useState(() => !getStoredConsent());
    const [isModalOpen, setIsModalOpen] = useState(false);

    function saveConsent(consent) {
        setStoredConsent(consent);
        setIsModalOpen(false);
        setIsVisible(false);
    }

    if (!isVisible) return null;

    return (
        <>
            <div className="cookie-banner">
                <p className="mb-0">{t('cookies.banner.text')}</p>
                <div className="cookie-actions">
                    <button type="button" className="editorial-button editorial-button--text" onClick={() => setIsModalOpen(true)}>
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
            <CookieSettings isOpen={isModalOpen} onSave={saveConsent} currentConsent={getStoredConsent()} />
        </>
    );
}
