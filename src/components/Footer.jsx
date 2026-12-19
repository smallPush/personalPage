import { Container } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { openCookieSettings } from '../utils/cookieConsent';

const Footer = () => {
  const { t } = useTranslation();
  return (
    <footer className="site-footer py-5 text-center">
      <Container>
        <div className="d-flex flex-wrap justify-content-center gap-3 gap-md-4 mb-3 small">
          <Link to="/donor-funnel" className="text-muted text-decoration-none hover-text-primary">
            {t('footer.donorFunnel', 'Donor Funnel')}
          </Link>
          <Link to="/event-funnel" className="text-muted text-decoration-none hover-text-primary">
            {t('footer.eventFunnel', 'Event Funnel')}
          </Link>
          <Link to="/fundaciones-barcelona" className="text-muted text-decoration-none hover-text-primary">
            {t('footer.bcnFunnel', 'Fundaciones Barcelona')}
          </Link>
          <Link to="/news" className="text-muted text-decoration-none hover-text-primary">
            {t('navigation.notices', 'Noticias')}
          </Link>
          <a href="https://github.com/smallPush" target="_blank" rel="noopener noreferrer" className="text-muted text-decoration-none hover-text-primary">
            {t('footer.github', 'GitHub')}
          </a>
          <a href="mailto:info@smallpush.org" className="text-muted text-decoration-none hover-text-primary">
            info@smallpush.org
          </a>
        </div>
        <div className="d-flex flex-wrap justify-content-center gap-3 gap-md-4 mb-4 small">
          <Link to="/privacidad" className="text-muted text-decoration-none hover-text-primary">
            {t('footer.privacy', 'Privacidad')}
          </Link>
          <Link to="/cookies" className="text-muted text-decoration-none hover-text-primary">
            {t('footer.cookies', 'Cookies')}
          </Link>
          <button
            type="button"
            onClick={openCookieSettings}
            className="footer-link-btn text-muted text-decoration-none hover-text-primary"
          >
            {t('footer.cookieSettings', 'Configurar cookies')}
          </button>
        </div>
        <div className="site-footer__rule" aria-hidden="true" />
        <p className="small mb-2 text-muted">
          {t('footer.location', 'Barcelona · Consultoría CiviCRM para ONG y fundaciones en toda España')}
        </p>
        <p className="small mb-0 text-muted">&copy; {new Date().getFullYear()} SMALLPUSH. {t('footer.rights')}</p>
      </Container>
    </footer>
  );
};

export default Footer;
