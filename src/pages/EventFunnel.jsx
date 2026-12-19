import { useTranslation } from 'react-i18next';
import { HashLink } from 'react-router-hash-link';
import { contactHref } from '../config/contact';
import useSeo from '../utils/useSeo';
import Icon from '../components/Icon';
import { localizePath, normalizeLang } from '../utils/localePath';

const snapshot = ['registrations', 'payments', 'attendance', 'followup'];
const benefits = [
  ['registration', 'ticket'],
  ['payments', 'credit-card'],
  ['attendance', 'clipboard-check'],
];
const steps = [1, 2, 3, 4];
const deliverables = [1, 2, 3, 4, 5];

export default function EventFunnel() {
  const { t, i18n } = useTranslation();
  const lang = normalizeLang(i18n?.language);
  const contact = contactHref({ topic: 'events', source: '/event-funnel', lang });

  useSeo(
    t('eventFunnel.seo.title', 'Event Registration Funnel for Nonprofits - SmallPush'),
    t('eventFunnel.seo.description', 'Landing, registrations, attendance tracking and payments for nonprofit events.'),
    {
      image: '/logo.png',
      url: globalThis.location ? new URL(localizePath('/event-funnel', lang), globalThis.location.origin).href : undefined,
      keywords: t('eventFunnel.seo.keywords', 'event funnel, nonprofit events, registrations, attendance, payments, CiviCRM'),
    },
  );

  return (
    <div className="editorial-page page-wrap event-page">
      <section className="editorial-hero" aria-labelledby="event-title">
        <div>
          <h1 className="editorial-title" id="event-title">
            {t('eventFunnel.hero.title')}{' '}<em>{t('eventFunnel.hero.accent')}</em>
          </h1>
          <p className="editorial-intro">{t('eventFunnel.hero.subtitle')}</p>
          <div className="editorial-actions">
            <HashLink to={contact} className="editorial-button editorial-button--primary">
              {t('eventFunnel.hero.primaryCta')} <span aria-hidden="true">→</span>
            </HashLink>
            <a href="#journey" className="editorial-button editorial-button--text">
              {t('eventFunnel.hero.secondaryCta')} <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>

        <div className="inverse-panel event-snapshot">
          <h2 className="editorial-heading">{t('eventFunnel.snapshot.label')}</h2>
          <dl>
            {snapshot.map((item) => (
              <div key={item}>
                <dt>{t(`eventFunnel.snapshot.${item}`)}</dt>
                <dd>{t(`eventFunnel.snapshot.${item}Value`)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="editorial-section">
        <div className="editorial-grid editorial-grid--three">
          {benefits.map(([id, icon]) => (
            <div className="editorial-card" key={id}>
              <span className="editorial-icon"><Icon name={icon} /></span>
              <h3>{t(`eventFunnel.value.${id}.title`)}</h3>
              <p>{t(`eventFunnel.value.${id}.text`)}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="journey" className="editorial-section" aria-labelledby="event-journey-title">
        <h2 className="editorial-heading" id="event-journey-title">{t('eventFunnel.journey.title')}</h2>
        <p className="editorial-lead">{t('eventFunnel.journey.subtitle')}</p>
        <ol className="editorial-steps editorial-grid editorial-grid--four" role="list">
          {steps.map((step) => (
            <li key={step} className={`editorial-card editorial-step${step === 4 ? ' editorial-card--accent' : ''}`}>
              <span className="editorial-index" aria-hidden="true">{String(step).padStart(2, '0')}</span>
              <h3>{t(`eventFunnel.journey.step${step}.title`)}</h3>
              <p>{t(`eventFunnel.journey.step${step}.text`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="editorial-section editorial-split">
        <h2 className="editorial-heading">{t('eventFunnel.deliverables.title')}</h2>
        <ul className="event-deliverables" role="list">
          {deliverables.map((item) => (
            <li key={item}>
              <span aria-hidden="true">✓</span>{t(`eventFunnel.deliverables.item${item}`)}
            </li>
          ))}
        </ul>
      </section>

      <section className="inverse-panel editorial-callout">
        <div>
          <h2 className="editorial-heading">{t('eventFunnel.cta.title')}</h2>
          <p className="editorial-lead">{t('eventFunnel.cta.text')}</p>
        </div>
        <HashLink to={contact} className="editorial-button editorial-button--light">
          {t('eventFunnel.cta.button')} <span aria-hidden="true">→</span>
        </HashLink>
      </section>
    </div>
  );
}
