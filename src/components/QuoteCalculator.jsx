import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { HashLink } from 'react-router-hash-link';

const projectTypes = [
  { id: 'civi', icon: 'fa-address-book', rate: 50 },
  { id: 'drupal', icon: 'fa-code', rate: 60 },
  { id: 'payment', icon: 'fa-credit-card', rate: 70 },
  { id: 'fiscal', icon: 'fa-file-invoice', rate: 60 },
  { id: 'ads', icon: 'fa-chart-line', rate: 65 },
  { id: 'ai', icon: 'fa-wand-magic-sparkles', rate: 80 },
];

export default function QuoteCalculator() {
  const { t } = useTranslation();
  const [projectType, setProjectType] = useState(projectTypes[0]);
  const [hours, setHours] = useState(25);
  const hoursUnit = t('quote.hours.unit', 'h');
  const estimatedCost = `€${(hours * projectType.rate).toLocaleString()}`;
  const exampleSize = hours <= 15 ? 'small' : hours <= 40 ? 'medium' : 'large';

  function prefillContact() {
    const name = t(`quote.projectType.${projectType.id}`, projectType.id);
    const intro = t('quote.prefillIntro', 'Hola, he calculado una estimación en la web para:');
    const message = t('quote.prefillMessage', {
      defaultValue: '{{intro}} {{name}} (~{{hours}} {{hoursUnit}}, {{estimatedCost}}). Me gustaría recibir más información y analizar mi proyecto.',
      intro,
      name,
      hours,
      hoursUnit,
      estimatedCost,
    });
    window.dispatchEvent(new CustomEvent('prefill-contact', { detail: { message } }));
  }

  return (
    <>
      <h2 className="editorial-heading">{t('quote.title')}</h2>
      <p className="editorial-lead">{t('quote.subtitle', 'Build your custom project estimate in seconds.')}</p>
      <div className="quote-layout">
        <div className="editorial-card quote-controls">
          <fieldset>
            <legend>{t('quote.projectType.label')}</legend>
            <div className="quote-options">
              {projectTypes.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className="quote-option"
                  aria-pressed={projectType.id === item.id}
                  onClick={() => setProjectType(item)}
                >
                  <i className={`fa-solid ${item.icon}`} aria-hidden="true" />
                  <span>{t(`quote.projectType.${item.id}`)}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="quote-hours">
            <div>
              <label htmlFor="quote-hours">{t('quote.hours.label')}</label>
              <output htmlFor="quote-hours">{hours} {hoursUnit}</output>
            </div>
            <input
              id="quote-hours"
              type="range"
              min="5"
              max="200"
              step="5"
              value={hours}
              onChange={(event) => setHours(Number(event.target.value))}
            />
            <div className="quote-hours__limits" aria-hidden="true">
              <span>5 h</span><span>200 h+</span>
            </div>
          </div>

          <div className="quote-example">
            <h3>{t('quote.exampleTitle', 'Estimated Scope Example')}</h3>
            <p>{t(`quote.examples.${projectType.id}.${exampleSize}`)}</p>
          </div>
        </div>

        <div className="inverse-panel quote-result">
          <h3>{t('quote.result.title')}</h3>
          <p className="quote-result__total" aria-live="polite">{estimatedCost}</p>
          <p className="quote-result__note">{t('quote.result.disclaimer')}</p>
          <HashLink to="#contact" onClick={prefillContact} className="editorial-button editorial-button--light">
            {t('quote.cta', 'Discuss This Project')} <span aria-hidden="true">→</span>
          </HashLink>
        </div>
      </div>
    </>
  );
}
