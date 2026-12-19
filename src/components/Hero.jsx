import { useTranslation } from 'react-i18next';
import { HashLink } from 'react-router-hash-link';
import { Link } from 'react-router-dom';
import { contactHref } from '../config/contact';
import { localizePath, normalizeLang } from '../utils/localePath';

export default function Hero() {
  const { t, i18n } = useTranslation();
  const lang = normalizeLang(i18n?.language);

  const routes = [
    { topic: 'memberships', link: contactHref({ topic: 'memberships', lang }), Component: HashLink },
    { topic: 'payments', link: localizePath('/news/civicrm-bizum-redsys-donaciones', lang), Component: Link },
    { topic: 'modelo182', link: localizePath('/news/civicrm-modelo-182-guia-fiscal', lang), Component: Link },
  ];

  return (
    <header id="home" className="home-hero">
      <div className="editorial-hero">
        <div>
          <h1 className="editorial-title">
            {t('hero.title')}{' '}<em>{t('hero.accent')}</em>
          </h1>
          <p className="editorial-intro">{t('hero.subtitle')}</p>
          <div className="editorial-actions">
            <HashLink to={localizePath('/#contact', lang)} className="editorial-button editorial-button--primary">
              {t('hero.cta')} <span aria-hidden="true">→</span>
            </HashLink>
            <Link to={localizePath('/fundaciones-barcelona', lang)} className="editorial-button editorial-button--text">
              {t('hero.foundations')}
            </Link>
          </div>
        </div>
        <img
          className="editorial-photo"
          src="/images/consulting-team.webp"
          srcSet="/images/consulting-team-small.webp 720w, /images/consulting-team.webp 1280w"
          sizes="(min-width: 1280px) 600px, (min-width: 900px) 48vw, calc(100vw - 40px)"
          width="1280"
          height="960"
          fetchPriority="high"
          alt={t('hero.imageAlt')}
        />
      </div>
      <ul className="home-links editorial-grid editorial-grid--three" role="list">
        {routes.map(({ topic, link, Component: RouteLink }) => {
          const QuickLink = RouteLink;
          return (
            <li key={topic}>
              <QuickLink to={link} className="home-link">
                {t(`hero.needs.${topic}`)} <span aria-hidden="true">→</span>
              </QuickLink>
            </li>
          );
        })}
      </ul>
    </header>
  );
}
