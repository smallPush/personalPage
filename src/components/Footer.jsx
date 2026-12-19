import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { openCookieSettings } from '../utils/cookieConsent';
import { localizePath, normalizeLang } from '../utils/localePath';

const Footer = () => {
  const { t, i18n } = useTranslation();
  const lang = normalizeLang(i18n?.language);
  return (
    <footer className="site-footer">
      <div className="page-wrap site-footer__inner">
        <div className="site-footer__links">
          <Link to={localizePath('/donor-funnel', lang)}>{t('footer.donorFunnel', 'Donor Funnel')}</Link>
          <Link to={localizePath('/event-funnel', lang)}>{t('footer.eventFunnel', 'Event Funnel')}</Link>
          <Link to={localizePath('/fundaciones-barcelona', lang)}>{t('footer.bcnFunnel', 'Fundaciones Barcelona')}</Link>
          <Link to={localizePath('/news', lang)}>{t('navigation.notices', 'Guías')}</Link>
          <a href="https://github.com/smallPush" target="_blank" rel="noopener noreferrer">
            {t('footer.github', 'GitHub')}
          </a>
          <a href="mailto:info@smallpush.org">info@smallpush.org</a>
        </div>
        <div className="site-footer__links site-footer__links--legal">
          <Link to={localizePath('/privacidad', lang)}>{t('footer.privacy', 'Privacidad')}</Link>
          <Link to={localizePath('/cookies', lang)}>{t('footer.cookies', 'Cookies')}</Link>
          <button type="button" onClick={openCookieSettings} className="footer-link-btn">
            {t('footer.cookieSettings', 'Configurar cookies')}
          </button>
        </div>
        <div className="site-footer__rule" aria-hidden="true" />
        <p className="site-footer__meta mb-2">
          {t('footer.location', 'Barcelona · Consultoría CiviCRM para ONG y fundaciones en toda España')}
        </p>
        <p className="site-footer__meta mb-0">&copy; {new Date().getFullYear()} SMALLPUSH. {t('footer.rights')}</p>
      </div>
    </footer>
  );
};

export default Footer;
