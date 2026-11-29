import { useTranslation } from 'react-i18next';
import { HashLink } from 'react-router-hash-link';
import { contactHref } from '../config/contact';
import useSeo from '../utils/useSeo';
import './DonorFunnel.css';

const contactUrl = contactHref({ topic: 'donors', source: '/donor-funnel' });
const heroImage = '/images/donor-team.webp';
const phases = ['phase1', 'phase2', 'phase3', 'phase4'];
const technologies = ['meta', 'fastapi', 'langchain', 'symfony'];

export default function DonorFunnel() {
  const { t } = useTranslation();

  useSeo(
    t('donorFunnel.seo.title'),
    t('donorFunnel.seo.description'),
    {
      image: heroImage,
      url: globalThis.location ? new URL('/donor-funnel', globalThis.location.origin).href : undefined,
      keywords: t('donorFunnel.seo.keywords'),
    },
  );

  return (
    <div className="donor-page">
      <section className="donor-wrap donor-hero" aria-labelledby="donor-title">
        <div className="donor-hero__copy">
          <h1 id="donor-title" className="donor-hero__title">
            {t('donorFunnel.hero.title')}{' '}
            <em>{t('donorFunnel.hero.accent')}</em>
          </h1>
          <p className="donor-hero__subtitle">{t('donorFunnel.hero.subtitle')}</p>
          <div className="donor-hero__actions">
            <HashLink to={contactUrl} className="donor-button donor-button--primary">
              {t('donorFunnel.hero.primaryCta')}
              <span aria-hidden="true">→</span>
            </HashLink>
            <a href="#donor-journey" className="donor-button donor-button--text">
              {t('donorFunnel.hero.secondaryCta')}
              <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>

        <figure className="donor-hero__visual">
          <img
            className="donor-hero__image"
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
              <i className="fa-regular fa-comment-dots" />
            </span>
            <div>
              <span className="donor-example__label">{t('donorFunnel.hero.exampleLabel')}</span>
              <p>{t('donorFunnel.hero.exampleQuestion')}</p>
            </div>
          </figcaption>
        </figure>
      </section>

      <section id="donor-journey" className="donor-wrap donor-journey" aria-labelledby="donor-journey-title">
        <div className="donor-section-heading">
          <h2 id="donor-journey-title">{t('donorFunnel.journey.title')}</h2>
          <p>{t('donorFunnel.journey.intro')}</p>
        </div>
        <ol className="donor-steps" role="list">
          {phases.map((phase, index) => (
            <li key={phase} className="donor-step">
              <span className="donor-step__number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <h3>{t(`donorFunnel.journey.${phase}.title`)}</h3>
              <p>{t(`donorFunnel.journey.${phase}.desc`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="donor-wrap donor-technology" aria-labelledby="donor-technology-title">
        <div className="donor-section-heading">
          <h2 id="donor-technology-title">{t('donorFunnel.ecosystem.title')}</h2>
          <p>{t('donorFunnel.ecosystem.intro')}</p>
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

      <section className="donor-wrap donor-contact" aria-labelledby="donor-contact-title">
        <div className="donor-contact__panel">
          <div>
            <h2 id="donor-contact-title">{t('donorFunnel.cta.title')}</h2>
            <p>{t('donorFunnel.cta.text')}</p>
          </div>
          <HashLink to={contactUrl} className="donor-button donor-button--light">
            {t('donorFunnel.cta.button')}
            <span aria-hidden="true">→</span>
          </HashLink>
        </div>
      </section>
    </div>
  );
}
