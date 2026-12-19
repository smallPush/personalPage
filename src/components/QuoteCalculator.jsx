import { useTranslation } from 'react-i18next';
import { HashLink } from 'react-router-hash-link';

const packages = [
  { id: 'audit', icon: 'fa-file-invoice', topic: 'modelo182', featured: false },
  { id: 'payments', icon: 'fa-credit-card', topic: 'payments', featured: true },
  { id: 'implementation', icon: 'fa-address-book', topic: 'memberships', featured: false },
];

export default function QuoteCalculator() {
  const { t } = useTranslation();

  function prefillPackage(pkg) {
    const title = t(`quote.packages.${pkg.id}.title`);
    const price = t(`quote.packages.${pkg.id}.price`);
    const message = t('quote.prefillMessage', {
      defaultValue: `Hola, me interesa el paquete «${title}» (${price}). Me gustaría agendar el diagnóstico gratuito de 30 minutos para revisar nuestro caso.`,
      title,
      price,
    });
    window.dispatchEvent(new CustomEvent('prefill-contact', {
      detail: { message, topic: pkg.topic },
    }));
  }

  return (
    <>
      <h2 className="editorial-heading">{t('quote.title')}</h2>
      <p className="editorial-lead">{t('quote.subtitle')}</p>

      <div className="editorial-grid editorial-grid--three packages-grid">
        {packages.map((pkg) => {
          const rawDeliverables = t(`quote.packages.${pkg.id}.deliverables`, { returnObjects: true });
          const deliverables = Array.isArray(rawDeliverables) ? rawDeliverables : [];

          return (
            <article
              key={pkg.id}
              className={`editorial-card package-card${pkg.featured ? ' editorial-card--accent' : ''}`}
            >
              <div className="package-card__header">
                <i className={`editorial-icon fa-solid ${pkg.icon}`} aria-hidden="true" />
                {pkg.featured && (
                  <span className="package-card__badge">{t('quote.featuredBadge')}</span>
                )}
              </div>
              <h3>{t(`quote.packages.${pkg.id}.title`)}</h3>
              <p className="package-card__price">{t(`quote.packages.${pkg.id}.price`)}</p>
              <p className="package-card__meta">{t(`quote.packages.${pkg.id}.timeline`)}</p>
              <p className="package-card__summary">{t(`quote.packages.${pkg.id}.summary`)}</p>
              {deliverables.length > 0 && (
                <ul className="package-card__list" role="list">
                  {deliverables.map((item) => (
                    <li key={item}>
                      <span aria-hidden="true">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
              <HashLink
                to="#contact"
                onClick={() => prefillPackage(pkg)}
                className={`editorial-button ${pkg.featured ? 'editorial-button--primary' : 'editorial-button--outline'} package-card__cta`}
              >
                {t('quote.cta')} <span aria-hidden="true">→</span>
              </HashLink>
            </article>
          );
        })}
      </div>

      <div className="inverse-panel editorial-callout packages-custom">
        <div>
          <h3>{t('quote.custom.title')}</h3>
          <p>{t('quote.custom.note')}</p>
        </div>
        <HashLink to="#contact" className="editorial-button editorial-button--light">
          {t('quote.custom.cta')} <span aria-hidden="true">→</span>
        </HashLink>
      </div>
    </>
  );
}
