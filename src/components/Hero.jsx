import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { HashLink } from 'react-router-hash-link';
import { Link } from 'react-router-dom';
import { contactHref } from '../config/contact';
import { localizePath, normalizeLang } from '../utils/localePath';
import HeroDonorFlow from './HeroDonorFlow';

export default function Hero() {
  const { t, i18n } = useTranslation();
  const lang = normalizeLang(i18n?.language);
  const [activeTopic, setActiveTopic] = useState(null);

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
        <HeroDonorFlow activeTopic={activeTopic} />
      </div>
      <ul className="home-links editorial-grid editorial-grid--three" role="list">
        {routes.map(({ topic, link, Component: RouteLink }) => {
          const QuickLink = RouteLink;
          return (
            <li key={topic}>
              <QuickLink
                to={link}
                className={`home-link${activeTopic === topic ? ' is-active' : ''}`}
                onMouseEnter={() => setActiveTopic(topic)}
                onMouseLeave={() => setActiveTopic(null)}
                onFocus={() => setActiveTopic(topic)}
                onBlur={() => setActiveTopic(null)}
              >
                {t(`hero.needs.${topic}`)} <span aria-hidden="true">→</span>
              </QuickLink>
            </li>
          );
        })}
      </ul>
    </header>
  );
}
