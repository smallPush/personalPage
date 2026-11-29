import { useState } from 'react';
import { useTranslation } from 'react-i18next';

const services = [
  ['civi', 'fa-address-book'],
  ['drupal', 'fa-code'],
  ['payment', 'fa-credit-card'],
  ['fiscal', 'fa-file-invoice'],
  ['ads', 'fa-chart-line'],
  ['ai', 'fa-wand-magic-sparkles'],
];

export default function Services() {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(null);

  return (
    <>
      <h2 className="editorial-heading mb-4">{t('services.title')}</h2>
      <div className="editorial-grid editorial-grid--three">
        {services.map(([id, icon]) => {
          const isExpanded = expanded === id;
          const detailsId = `service-${id}-details`;
          const title = t(`services.${id}.title`);
          return (
            <div className={`editorial-card service-card${isExpanded ? ' editorial-card--accent' : ''}`} key={id}>
              <i className={`editorial-icon fa-solid ${icon}`} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{t(`services.${id}.text`)}</p>
              <div id={detailsId} className="service-card__details" hidden={!isExpanded}>
                <p>{t(`services.${id}.details`)}</p>
              </div>
              <button
                type="button"
                className="service-card__toggle"
                aria-expanded={isExpanded}
                aria-controls={detailsId}
                aria-label={`${t(isExpanded ? 'services.collapse' : 'services.expand')} · ${title}`}
                onClick={() => setExpanded(isExpanded ? null : id)}
              >
                {t(isExpanded ? 'services.collapse' : 'services.expand')}
                <span aria-hidden="true">{isExpanded ? '−' : '+'}</span>
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
