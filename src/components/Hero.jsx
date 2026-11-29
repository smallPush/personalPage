import { Container, Button } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { HashLink } from 'react-router-hash-link';
import { Link } from 'react-router-dom';
import { contactHref } from '../config/contact';

const Hero = () => {
  const { t } = useTranslation();

  return (
    <div className="hero-section text-center py-4 mb-4" id="home">
      <Container className="py-4">
        <div className="mb-4 d-inline-block">
          <img src="/logo-alt.svg" alt="SmallPush Icon" width="90" height="90" className="img-fluid" />
        </div>
        <h1 className="text-fluid-xl mb-3 mt-2">{t('hero.title')}</h1>
        <p className="hero-subtitle mb-4 mx-auto" style={{ maxWidth: '720px' }}>
          {t('hero.subtitle')}
        </p>
        <Button
          as={HashLink}
          smooth
          to="/#contact"
          variant="primary"
          size="lg"
          className="shadow-sm px-3 px-sm-5 py-3 rounded-3 fw-bold mt-2"
        >
          {t('hero.cta')}
        </Button>
        <ul className="list-unstyled d-flex flex-wrap justify-content-center gap-2 mt-4 mb-3">
          <li>
            <HashLink to={contactHref({ topic: 'memberships' })} smooth className="btn btn-outline-primary">
              {t('hero.needs.memberships')}
            </HashLink>
          </li>
          <li>
            <Link to="/news/civicrm-bizum-redsys-donaciones" className="btn btn-outline-primary">
              {t('hero.needs.payments')}
            </Link>
          </li>
          <li>
            <Link to="/news/civicrm-modelo-182-guia-fiscal" className="btn btn-outline-primary">
              {t('hero.needs.modelo182')}
            </Link>
          </li>
        </ul>
        <Link to="/fundaciones-barcelona" className="fw-semibold">{t('hero.foundations')}</Link>
      </Container>
    </div>
  );
};

export default Hero;
