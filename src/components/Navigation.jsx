import { useState, useEffect, useMemo } from 'react';
import { Navbar, Nav, Container } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { LinkContainer } from 'react-router-bootstrap';
import { useLocation } from 'react-router-dom';
import { HashLink } from 'react-router-hash-link';
import LanguageSelector from './LanguageSelector';
import ThemeToggle from './ThemeToggle';
import { NAV_LINKS } from '../config/navigation';

const Navigation = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const pathname = location.pathname.replace(/\/+$/, '') || '/';
  const [expanded, setExpanded] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const linkHandlers = useMemo(() => {
    return NAV_LINKS.map((link) => () => {
      setExpanded(false);
      if (link.scrollToTop) {
        window.scrollTo(0, 0);
      }
    });
  }, []);

  return (
    <Navbar
      expand="lg"
      fixed="top"
      expanded={expanded}
      onToggle={(toggle) => setExpanded(toggle)}
      aria-label={t('a11y.primaryNav', 'Primary navigation')}
      className={`site-navbar ${scrolled || expanded ? 'site-navbar-scrolled' : ''}`}
    >
      <Container fluid="xxl" className="px-3 px-lg-4">
        <LinkContainer to="/">
          <Navbar.Brand className="d-flex align-items-center me-2" onClick={() => {
            setExpanded(false);
            window.scrollTo(0, 0);
          }}>
            <img
              src="/logo.svg"
              width="36"
              height="36"
              className="d-inline-block me-2 rounded-1"
              alt="SmallPush Logo"
            />
            <span className="fw-bold tracking-tight">SmallPush</span>
          </Navbar.Brand>
        </LinkContainer>
        <Navbar.Toggle
          aria-controls="basic-navbar-nav"
          aria-expanded={expanded}
          aria-label={t('a11y.toggleMenu', 'Toggle navigation menu')}
          className="shadow-none px-2 py-1"
        />
        <Navbar.Collapse id="basic-navbar-nav" className="mt-2 mt-lg-0">
          <Nav className="ms-auto align-items-lg-center gap-1" onSelect={() => setExpanded(false)}>
            {NAV_LINKS.map((link, index) => {
              const isActive = link.isActive({ ...location, pathname });
              const className = `nav-menu-link px-2 py-2 rounded-3 ${isActive ? 'nav-menu-link-active' : ''}`;

              const label = link.fallback
                ? t(link.labelKey, link.fallback)
                : t(link.labelKey);

              if (link.type === 'link') {
                return (
                  <LinkContainer key={link.to} to={link.to}>
                    <Nav.Link className={className} onClick={linkHandlers[index]}>
                      {label}
                    </Nav.Link>
                  </LinkContainer>
                );
              }

              return (
                <Nav.Link
                  key={link.to}
                  as={HashLink}
                  to={link.to}
                  className={className}
                  onClick={linkHandlers[index]}
                >
                  {label}
                </Nav.Link>
              );
            })}

            <div className="nav-utilities-wrapper ms-lg-2 pt-2 pt-lg-0 mt-2 mt-lg-0 d-flex align-items-center gap-1">
              <ThemeToggle />
              <LanguageSelector />
            </div>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Navigation;
