import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { openCookieSettings } from '../utils/cookieConsent';
import useSeo from '../utils/useSeo';
import { localizePath, normalizeLang } from '../utils/localePath';

const storageItems = ['theme', 'consent', 'ga'];

export default function CookiesPolicy() {
  const { t, i18n } = useTranslation();
  const lang = normalizeLang(i18n?.language);

  useSeo(
    t('cookiesPolicy.seo.title'),
    t('cookiesPolicy.seo.description'),
    {
      keywords: t('cookiesPolicy.seo.keywords'),
      url: globalThis.location ? new URL(localizePath('/cookies', lang), globalThis.location.origin).href : undefined,
    },
  );

  return (
    <div className="page-wrap editorial-page legal-page">
      <header className="legal-header">
        <h1 className="editorial-title">{t('cookiesPolicy.title')}</h1>
        <p className="editorial-intro">{t('cookiesPolicy.intro')}</p>
        <p className="text-muted small mb-0">{t('cookiesPolicy.updated')}</p>
      </header>

      <section className="editorial-section legal-section">
        <h2 className="editorial-heading">{t('cookiesPolicy.whatTitle')}</h2>
        <p className="editorial-lead">{t('cookiesPolicy.whatBody')}</p>
      </section>

      <section className="editorial-section legal-section">
        <h2 className="editorial-heading">{t('cookiesPolicy.listTitle')}</h2>
        <div className="table-responsive mt-3">
          <table className="legal-table">
            <thead>
              <tr>
                <th>{t('cookiesPolicy.table.name')}</th>
                <th>{t('cookiesPolicy.table.type')}</th>
                <th>{t('cookiesPolicy.table.purpose')}</th>
                <th>{t('cookiesPolicy.table.duration')}</th>
              </tr>
            </thead>
            <tbody>
              {storageItems.map((item) => (
                <tr key={item}>
                  <td><code>{t(`cookiesPolicy.items.${item}.name`)}</code></td>
                  <td>{t(`cookiesPolicy.items.${item}.type`)}</td>
                  <td>{t(`cookiesPolicy.items.${item}.purpose`)}</td>
                  <td>{t(`cookiesPolicy.items.${item}.duration`)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="editorial-section legal-section">
        <h2 className="editorial-heading">{t('cookiesPolicy.manageTitle')}</h2>
        <p className="editorial-lead">{t('cookiesPolicy.manageBody')}</p>
        <div className="editorial-actions mt-4">
          <button
            type="button"
            className="editorial-button editorial-button--primary"
            onClick={openCookieSettings}
          >
            {t('cookiesPolicy.manageButton')}
          </button>
          <Link to={localizePath('/privacidad', lang)} className="editorial-button editorial-button--text">
            {t('cookiesPolicy.relatedPrivacy')}
          </Link>
        </div>
      </section>
    </div>
  );
}
