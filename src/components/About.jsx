import { useTranslation } from 'react-i18next';
import Icon from './Icon';

const pillars = [
  { id: 'experience', icon: 'clock-rotate-left', title: '+14 Años en el Tercer Sector', desc: 'Conocemos el día a día y los retos de ONGs y fundaciones.' },
  { id: 'fiscal', icon: 'building-columns', title: 'Ecosistema Español y Modelo 182', desc: 'Integración con Redsys, Bizum, SEPA y Modelo 182 para la AEAT.' },
  { id: 'openSource', icon: 'lock-open', title: 'Soberanía de Datos (Open Source)', desc: 'Tus datos son tuyos con CiviCRM y Drupal, sin pagar licencias por contacto.' },
  { id: 'automation', icon: 'wand-magic-sparkles', title: 'Automatización e IA Práctica', desc: 'Captación conectada al CRM y agentes que ahorran horas de trabajo.' },
];

export default function About() {
  const { t } = useTranslation();

  return (
    <div className="editorial-split">
      <div>
        <h2 className="editorial-heading">{t('about.title')}</h2>
        <p className="editorial-lead">{t('about.text')}</p>
        <aside className="editorial-card about-profile">
          <p className="about-profile__role">{t('about.profile.role')}</p>
          <p className="about-profile__name"><strong>{t('about.profile.name')}</strong></p>
          <p className="about-profile__bio">{t('about.profile.bio')}</p>
          <div className="about-profile__links">
            <a href="mailto:info@smallpush.org">info@smallpush.org</a>
            <a href="https://github.com/smallPush" target="_blank" rel="noopener noreferrer">
              {t('about.profile.github')}
            </a>
          </div>
        </aside>
      </div>
      <div className="editorial-grid">
        {pillars.map(({ id, icon, title, desc }) => (
          <div className="editorial-fact" key={id}>
            <span className="editorial-icon"><Icon name={icon} /></span>
            <h3>{t(`about.pillars.${id}.title`, title)}</h3>
            <p>{t(`about.pillars.${id}.desc`, desc)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
