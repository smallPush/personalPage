import { Form, Alert } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { getBookingUrl } from '../config/contact';
import useContactSubmit from '../hooks/useContactSubmit';
import useSeo from '../utils/useSeo';

const benefits = [
  ['socios', 'fa-users'],
  ['pagos', 'fa-euro-sign'],
  ['fiscal', 'fa-file-invoice'],
];
const trustItems = ['response', 'noPressure', 'privacy'];

const CiviCrmFunnel = () => {
  const { t } = useTranslation();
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
      url: globalThis.location ? new URL(source, globalThis.location.origin).href : undefined,
      keywords: t('civiFunnelBcn.seo.keywords', 'CiviCRM, fundaciones, Barcelona, tercer sector, CRM, modelo 182, donativos'),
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
              <i className={`editorial-icon fa-solid ${icon}`} aria-hidden="true" />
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
            <Form action={formAction} method="post" onSubmit={handleSubmit} className="text-start">
              <div hidden>
                <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" />
              </div>
              <input type="hidden" name="contact_origin" value={source} />
              <input type="hidden" name="contact_topic" value={topic} />
              {/^\d{1,12}$/.test(cid || '') && <input type="hidden" name="cid" value={cid} />}

              <div className="contact-fields">
                <Form.Group controlId="foundationName">
                  <Form.Label>{t('civiFunnelBcn.form.foundationName')}</Form.Label>
                  <Form.Control
                    type="text"
                    name="foundationName"
                    autoComplete="organization"
                    maxLength={160}
                    required
                  />
                </Form.Group>
                <Form.Group controlId="contactName">
                  <Form.Label>{t('civiFunnelBcn.form.contactName', 'Persona de Contacto')}</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    autoComplete="name"
                    maxLength={120}
                    required
                  />
                </Form.Group>
                <Form.Group controlId="email">
                  <Form.Label>{t('civiFunnelBcn.form.email', 'Correo Electrónico')}</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                  />
                </Form.Group>
                <Form.Group controlId="phone">
                  <Form.Label>{t('civiFunnelBcn.form.phone')}</Form.Label>
                  <Form.Control
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    maxLength={40}
                  />
                </Form.Group>
                <Form.Group controlId="problem" className="contact-fields__wide">
                  <Form.Label>{t('civiFunnelBcn.form.problem')}</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    name="message"
                    maxLength={3000}
                  />
                </Form.Group>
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
            </Form>
            {feedback && (
              <Alert variant={status === 'success' ? 'success' : 'danger'} className="mt-3 mb-0">
                {status === 'success' ? t('civiFunnelBcn.form.success') : feedback}
              </Alert>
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
