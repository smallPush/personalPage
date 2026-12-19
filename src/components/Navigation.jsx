import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { HashLink } from 'react-router-hash-link';
import LanguageSelector from './LanguageSelector';
import ThemeToggle from './ThemeToggle';
import Icon from './Icon';
import { NAV_LINKS } from '../config/navigation';
import { localizePath, normalizeLang, stripLangPrefix } from '../utils/localePath';

const Navigation = () => {
  const { t, i18n } = useTranslation();
  const lang = normalizeLang(i18n?.language);
  const location = useLocation();
  const pathname = stripLangPrefix(location.pathname);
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
    <header className={`site-navbar${scrolled || expanded ? ' site-navbar-scrolled' : ''}`}>
      <nav
        className="site-navbar__inner"
        aria-label={t('a11y.primaryNav', 'Primary navigation')}
      >
        <Link
          to={localizePath('/', lang)}
          className="navbar-brand"
          onClick={() => {
            setExpanded(false);
            window.scrollTo(0, 0);
          }}
        >
          <img
            src="/logo.svg"
            width="36"
            height="36"
            alt="SmallPush Logo"
          />
          <span className="fw-bold tracking-tight">SmallPush</span>
        </Link>

        <button
          type="button"
          className="navbar-toggler"
          aria-controls="primary-nav"
          aria-expanded={expanded}
          aria-label={t('a11y.toggleMenu', 'Toggle navigation menu')}
          onClick={() => setExpanded((prev) => !prev)}
        >
          <Icon name={expanded ? 'close' : 'menu'} size={22} />
        </button>

        <div id="primary-nav" className={`site-nav${expanded ? ' site-nav--open' : ''}`}>
          <div className="site-nav__links">
            {NAV_LINKS.map((link, index) => {
              const isActive = link.isActive({ ...location, pathname });
              const className = `nav-menu-link${isActive ? ' nav-menu-link-active' : ''}`;
              const label = link.fallback
                ? t(link.labelKey, link.fallback)
                : t(link.labelKey);

              if (link.type === 'link') {
                return (
                  <Link
                    key={link.to}
                    to={localizePath(link.to, lang)}
                    className={className}
                    onClick={linkHandlers[index]}
                  >
                    {label}
                  </Link>
                );
              }

              return (
                <HashLink
                  key={link.to}
                  to={localizePath(link.to, lang)}
                  className={className}
                  onClick={linkHandlers[index]}
                >
                  {label}
                </HashLink>
              );
            })}
          </div>

          <div className="nav-utilities-wrapper">
            <ThemeToggle />
            <LanguageSelector />
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navigation;
