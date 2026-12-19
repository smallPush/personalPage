import { useTranslation } from 'react-i18next';
import { HashLink } from 'react-router-hash-link';
import { contactHref } from '../config/contact';
import useSeo from '../utils/useSeo';
import Icon from '../components/Icon';
import { localizePath, normalizeLang } from '../utils/localePath';

const heroImage = '/images/donor-team.webp';
const phases = ['phase1', 'phase2', 'phase3', 'phase4'];
const technologies = ['meta', 'fastapi', 'langchain', 'symfony'];

export default function DonorFunnel() {
  const { t, i18n } = useTranslation();
  const lang = normalizeLang(i18n?.language);
  const contactUrl = contactHref({ topic: 'donors', source: '/donor-funnel', lang });

  useSeo(
    t('donorFunnel.seo.title'),
    t('donorFunnel.seo.description'),
    {
      image: heroImage,
      url: globalThis.location ? new URL(localizePath('/donor-funnel', lang), globalThis.location.origin).href : undefined,
      keywords: t('donorFunnel.seo.keywords'),
    },
  );

  return (
    <div className="editorial-page donor-page">
      <section className="page-wrap editorial-hero" aria-labelledby="donor-title">
        <div className="donor-hero__copy">
          <h1 id="donor-title" className="editorial-title">
            {t('donorFunnel.hero.title')}{' '}
            <em>{t('donorFunnel.hero.accent')}</em>
          </h1>
          <p className="editorial-intro">{t('donorFunnel.hero.subtitle')}</p>
          <div className="editorial-actions">
            <HashLink to={contactUrl} className="editorial-button editorial-button--primary">
              {t('donorFunnel.hero.primaryCta')}
              <span aria-hidden="true">→</span>
            </HashLink>
            <a href="#donor-journey" className="editorial-button editorial-button--text">
              {t('donorFunnel.hero.secondaryCta')}
              <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>

        <figure className="donor-hero__visual">
          <img
            className="editorial-photo"
            src={heroImage}
            srcSet={`/images/donor-team-small.webp 720w, ${heroImage} 1280w`}
            sizes="(min-width: 1280px) 600px, (min-width: 900px) 48vw, calc(100vw - 40px)"
            width="1280"
            height="960"
            fetchPriority="high"
            alt={t('donorFunnel.hero.imageAlt')}
          />
          <figcaption className="donor-example">
            <span className="donor-example__icon" aria-hidden="true">
              <Icon name="comment-dots" size={16} />
            </span>
            <div>
              <span className="donor-example__label">{t('donorFunnel.hero.exampleLabel')}</span>
              <p>{t('donorFunnel.hero.exampleQuestion')}</p>
            </div>
          </figcaption>
        </figure>
      </section>

      <section id="donor-journey" className="page-wrap editorial-section" aria-labelledby="donor-journey-title">
        <div>
          <h2 id="donor-journey-title" className="editorial-heading">{t('donorFunnel.journey.title')}</h2>
          <p className="editorial-lead">{t('donorFunnel.journey.intro')}</p>
        </div>
        <ol className="editorial-steps editorial-grid editorial-grid--four" role="list">
          {phases.map((phase, index) => (
            <li key={phase} className={`editorial-card editorial-step${index === 3 ? ' editorial-card--accent' : ''}`}>
              <span className="editorial-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <h3>{t(`donorFunnel.journey.${phase}.title`)}</h3>
              <p>{t(`donorFunnel.journey.${phase}.desc`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="page-wrap editorial-section editorial-split" aria-labelledby="donor-technology-title">
        <div>
          <h2 id="donor-technology-title" className="editorial-heading">{t('donorFunnel.ecosystem.title')}</h2>
          <p className="editorial-lead">{t('donorFunnel.ecosystem.intro')}</p>
        </div>
        <dl className="donor-technology__list">
          {technologies.map((technology) => (
            <div key={technology} className="donor-technology__item">
              <dt>{t(`donorFunnel.ecosystem.${technology}.title`)}</dt>
              <dd>{t(`donorFunnel.ecosystem.${technology}.desc`)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="page-wrap donor-contact" aria-labelledby="donor-contact-title">
        <div className="inverse-panel editorial-callout">
          <div>
            <h2 id="donor-contact-title" className="editorial-heading">{t('donorFunnel.cta.title')}</h2>
            <p className="editorial-lead">{t('donorFunnel.cta.text')}</p>
          </div>
          <HashLink to={contactUrl} className="editorial-button editorial-button--light">
            {t('donorFunnel.cta.button')}
            <span aria-hidden="true">→</span>
          </HashLink>
        </div>
      </section>
    </div>
  );
}
