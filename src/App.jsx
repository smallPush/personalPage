import React, { Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import Home from './pages/Home';
import CookieBanner from './components/CookieBanner';
import { initializeConsent } from './utils/cookieConsent';
import { getLangFromPath, normalizeLang } from './utils/localePath';

const LazyNews = React.lazy(() => import('./pages/News'));
const LazyDonorFunnel = React.lazy(() => import('./pages/DonorFunnel'));
const LazyEventFunnel = React.lazy(() => import('./pages/EventFunnel'));
const LazyCiviCrmFunnel = React.lazy(() => import('./pages/CiviCrmFunnel'));
const LazyPrivacyPolicy = React.lazy(() => import('./pages/PrivacyPolicy'));
const LazyCookiesPolicy = React.lazy(() => import('./pages/CookiesPolicy'));
const LazyNotFound = React.lazy(() => import('./pages/NotFound'));

const LANG_PREFIXES = ['', '/ca', '/en'];

const defaultPages = {
  News: LazyNews,
  DonorFunnel: LazyDonorFunnel,
  EventFunnel: LazyEventFunnel,
  CiviCrmFunnel: LazyCiviCrmFunnel,
  PrivacyPolicy: LazyPrivacyPolicy,
  CookiesPolicy: LazyCookiesPolicy,
  NotFound: LazyNotFound,
};

function App({ initialPosts, prerender = false, pages = defaultPages }) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const {
    News = LazyNews,
    DonorFunnel = LazyDonorFunnel,
    EventFunnel = LazyEventFunnel,
    CiviCrmFunnel = LazyCiviCrmFunnel,
    PrivacyPolicy = LazyPrivacyPolicy,
    CookiesPolicy = LazyCookiesPolicy,
    NotFound = LazyNotFound,
  } = pages;

  useEffect(() => {
    initializeConsent();
  }, []);

  useEffect(() => {
    if (prerender) return;
    const routeLang = getLangFromPath(location.pathname);
    if (typeof i18n?.changeLanguage === 'function' && normalizeLang(i18n.language) !== routeLang) {
      i18n.changeLanguage(routeLang);
    }
  }, [location.pathname, i18n, prerender]);

  const routes = (
    <Routes>
      {LANG_PREFIXES.map((prefix) => (
        <React.Fragment key={prefix || 'es'}>
          <Route path={prefix || '/'} element={<Home />} />
          <Route path={`${prefix}/news`} element={<News initialPosts={initialPosts} />} />
          <Route path={`${prefix}/news/:id`} element={<News initialPosts={initialPosts} />} />
          <Route path={`${prefix}/donor-funnel`} element={<DonorFunnel />} />
          <Route path={`${prefix}/event-funnel`} element={<EventFunnel />} />
          <Route path={`${prefix}/fundaciones-barcelona`} element={<CiviCrmFunnel />} />
          <Route path={`${prefix}/privacidad`} element={<PrivacyPolicy />} />
          <Route path={`${prefix}/cookies`} element={<CookiesPolicy />} />
        </React.Fragment>
      ))}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        {t('a11y.skipToContent', 'Saltar al contenido principal')}
      </a>
      <Navigation />
      <main id="main-content" tabIndex={-1} className="app-main">
        {prerender ? routes : (
          <Suspense fallback={<div className="page-wrap editorial-page" aria-busy="true" />}>
            {routes}
          </Suspense>
        )}
      </main>
      <Footer />
      {!prerender && <CookieBanner />}
    </div>
  );
}

export default App;
