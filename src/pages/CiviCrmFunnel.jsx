import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { getBookingUrl } from '../config/contact';
import useContactSubmit from '../hooks/useContactSubmit';
import useSeo from '../utils/useSeo';
import Icon from '../components/Icon';
import { localizePath, normalizeLang } from '../utils/localePath';

const benefits = [
  ['socios', 'users'],
  ['pagos', 'euro-sign'],
  ['fiscal', 'file-invoice'],
];
const trustItems = ['response', 'noPressure', 'privacy'];

const CiviCrmFunnel = () => {
  const { t, i18n } = useTranslation();
  const lang = normalizeLang(i18n?.language);
  const [searchParams] = useSearchParams();
  const cid = searchParams.get('cid');
  const source = '/fundaciones-barcelona';
  const topic = 'foundations';
  const { status, feedback, isSubmitting, formAction, submitContactForm } = useContactSubmit({ source, topic });
  const bookingUrl = getBookingUrl();

  useSeo(
    t('civiFunnelBcn.seo.title', 'Integración CiviCRM para Fundaciones en Barcelona - SmallPush'),
    t('civiFunnelBcn.seo.description', 'Centraliza la gestión de socios, donativos y modelos fiscales de tu fundación con CiviCRM.'),
    {
      image: '/logo.png',
      url: globalThis.location ? new URL(localizePath(source, lang), globalThis.location.origin).href : undefined,
      keywords: t('civiFunnelBcn.seo.keywords', 'CiviCRM, fundaciones, Barcelona, tercer sector, CRM, modelo 182, donativos')
    }
  );

  async function handleSubmit(event) {
    const form = event.currentTarget;
    if (await submitContactForm(event)) form.reset();
  }

  return (
    <div className="editorial-page page-wrap foundations-page">
      <section className="editorial-hero" aria-labelledby="foundations-title">
        <div>
          <h1 className="editorial-title" id="foundations-title">
            {t('civiFunnelBcn.hero.title')}{' '}<em>{t('civiFunnelBcn.hero.accent')}</em>
          </h1>
          <p className="editorial-intro">{t('civiFunnelBcn.hero.subtitle')}</p>
          <a href="#contact-form" className="editorial-button editorial-button--primary">
            {t('civiFunnelBcn.hero.primaryCta')} <span aria-hidden="true">↓</span>
          </a>
        </div>
        <div className="foundation-benefits">
          {benefits.map(([id, icon]) => (
            <div className="editorial-card" key={id}>
              <span className="editorial-icon"><Icon name={icon} /></span>
              <div>
                <h2>{t(`civiFunnelBcn.value.${id}.title`)}</h2>
                <p>{t(`civiFunnelBcn.value.${id}.text`)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="contact-form" className="editorial-section">
        <div className="editorial-split">
          <div>
            <h2 className="editorial-heading">{t('civiFunnelBcn.form.title')}</h2>
            <p className="editorial-lead">{t('civiFunnelBcn.form.subtitle')}</p>
            <ul className="contact-trust" role="list">
              {trustItems.map((item) => (
                <li key={item}>
                  <span aria-hidden="true">✓</span>
                  <span>{t(`contact.trust.${item}`)}</span>
                </li>
              ))}
            </ul>
            {bookingUrl && (
              <a
                href={bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-button editorial-button--outline contact-booking"
              >
                {t('contact.bookingCta')} <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
          <div className="contact-panel">
            <form action={formAction} method="post" onSubmit={handleSubmit} className="text-start">
              <div hidden>
                <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" />
              </div>
              <input type="hidden" name="contact_origin" value={source} />
              <input type="hidden" name="contact_topic" value={topic} />
              {/^\d{1,12}$/.test(cid || '') && <input type="hidden" name="cid" value={cid} />}

              <div className="contact-fields">
                <div className="form-field">
                  <label htmlFor="foundationName" className="form-label">{t('civiFunnelBcn.form.foundationName')}</label>
                  <input
                    id="foundationName"
                    type="text"
                    name="foundationName"
                    className="form-control"
                    autoComplete="organization"
                    maxLength={160}
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="contactName" className="form-label">{t('civiFunnelBcn.form.contactName', 'Persona de Contacto')}</label>
                  <input
                    id="contactName"
                    type="text"
                    name="name"
                    className="form-control"
                    autoComplete="name"
                    maxLength={120}
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="email" className="form-label">{t('civiFunnelBcn.form.email', 'Correo Electrónico')}</label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    className="form-control"
                    autoComplete="email"
                    maxLength={254}
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="phone" className="form-label">{t('civiFunnelBcn.form.phone')}</label>
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    className="form-control"
                    autoComplete="tel"
                    maxLength={40}
                  />
                </div>
                <div className="form-field contact-fields__wide">
                  <label htmlFor="problem" className="form-label">{t('civiFunnelBcn.form.problem')}</label>
                  <textarea
                    id="problem"
                    rows={4}
                    name="message"
                    className="form-control"
                    maxLength={3000}
                  />
                </div>
              </div>
              <div className="d-grid">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="editorial-button editorial-button--primary"
                >
                  {t(isSubmitting ? 'contact.sending' : 'civiFunnelBcn.form.submit')}
                </button>
              </div>
              <p className="contact-privacy">{t('contact.privacyNote')}</p>
            </form>
            {feedback && (
              <div
                role="alert"
                className={`alert ${status === 'success' ? 'alert-success' : 'alert-danger'} mt-3 mb-0`}
              >
                {status === 'success' ? t('civiFunnelBcn.form.success') : feedback}
              </div>
            )}
            <p className="contact-alternative">
              {t('contact.emailAlternative')} <a href="mailto:info@smallpush.org">info@smallpush.org</a>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CiviCrmFunnel;
