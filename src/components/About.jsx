import { useTranslation } from 'react-i18next';

const pillars = [
  { id: 'experience', icon: 'fa-clock-rotate-left', title: '+14 Años en el Tercer Sector', desc: 'Conocemos el día a día y los retos de ONGs y fundaciones.' },
  { id: 'fiscal', icon: 'fa-building-columns', title: 'Ecosistema Español y Modelo 182', desc: 'Integración con Redsys, Bizum, SEPA y Modelo 182 para la AEAT.' },
  { id: 'openSource', icon: 'fa-lock-open', title: 'Soberanía de Datos (Open Source)', desc: 'Tus datos son tuyos con CiviCRM y Drupal, sin pagar licencias por contacto.' },
  { id: 'automation', icon: 'fa-wand-magic-sparkles', title: 'Automatización e IA Práctica', desc: 'Captación conectada al CRM y agentes que ahorran horas de trabajo.' },
];

export default function About() {
  const { t } = useTranslation();

  return (
    <div className="editorial-split">
      <div>
        <h2 className="editorial-heading">{t('about.title')}</h2>
        <p className="editorial-lead">{t('about.text')}</p>
      </div>
      <div className="editorial-grid">
        {pillars.map(({ id, icon, title, desc }) => (
          <div className="editorial-fact" key={id}>
            <i className={`editorial-icon fa-solid ${icon}`} aria-hidden="true" />
            <h3>{t(`about.pillars.${id}.title`, title)}</h3>
            <p>{t(`about.pillars.${id}.desc`, desc)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
