import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import useSeo from '../utils/useSeo';
import { localizePath, normalizeLang } from '../utils/localePath';

const sections = ['controller', 'purpose', 'legalBasis', 'processors', 'retention', 'rights'];

export default function PrivacyPolicy() {
  const { t, i18n } = useTranslation();
  const lang = normalizeLang(i18n?.language);

  useSeo(
    t('privacy.seo.title'),
    t('privacy.seo.description'),
    {
      keywords: t('privacy.seo.keywords'),
      url: globalThis.location ? new URL(localizePath('/privacidad', lang), globalThis.location.origin).href : undefined,
    },
  );

  return (
    <div className="page-wrap editorial-page legal-page">
      <header className="legal-header">
        <h1 className="editorial-title">{t('privacy.title')}</h1>
        <p className="editorial-intro">{t('privacy.intro')}</p>
        <p className="text-muted small mb-0">{t('privacy.updated')}</p>
      </header>

      {sections.map((section) => (
        <section key={section} className="editorial-section legal-section">
          <h2 className="editorial-heading">{t(`privacy.sections.${section}.title`)}</h2>
          <p className="editorial-lead">{t(`privacy.sections.${section}.body`)}</p>
          {section === 'rights' && (
            <p className="mt-3 mb-0">
              {t('privacy.sections.rights.aepdPrefix')}{' '}
              <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">
                www.aepd.es
              </a>
              .
            </p>
          )}
        </section>
      ))}

      <section className="editorial-section legal-section">
        <p className="mb-0">
          <Link to={localizePath('/cookies', lang)}>{t('privacy.relatedCookies')}</Link>
          {' · '}
          <a href="mailto:info@smallpush.org">info@smallpush.org</a>
        </p>
      </section>
    </div>
  );
}
