import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import useSeo from '../utils/useSeo';
import { localizePath, normalizeLang } from '../utils/localePath';

export default function NotFound() {
  const { t, i18n } = useTranslation();
  const lang = normalizeLang(i18n?.language);

  useSeo(
    t('notFound.seo.title'),
    t('notFound.seo.description'),
    {
      robots: 'noindex, nofollow',
    },
  );

  return (
    <section className="page-wrap editorial-page not-found-page" aria-labelledby="not-found-title">
      <p className="editorial-index mb-3">404</p>
      <h1 id="not-found-title" className="editorial-title">{t('notFound.title')}</h1>
      <p className="editorial-intro">{t('notFound.description')}</p>
      <div className="editorial-actions">
        <Link to={localizePath('/', lang)} className="editorial-button editorial-button--primary">
          {t('notFound.homeCta')} <span aria-hidden="true">→</span>
        </Link>
        <Link to={localizePath('/news', lang)} className="editorial-button editorial-button--outline">
          {t('notFound.newsCta')}
        </Link>
      </div>
    </section>
  );
}
