import React, { Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import Home from './pages/Home';
import CookieBanner from './components/CookieBanner';
import { initializeConsent } from './utils/cookieConsent';

const LazyNews = React.lazy(() => import('./pages/News'));
const LazyDonorFunnel = React.lazy(() => import('./pages/DonorFunnel'));
const LazyEventFunnel = React.lazy(() => import('./pages/EventFunnel'));
const LazyCiviCrmFunnel = React.lazy(() => import('./pages/CiviCrmFunnel'));
const LazyPrivacyPolicy = React.lazy(() => import('./pages/PrivacyPolicy'));
const LazyCookiesPolicy = React.lazy(() => import('./pages/CookiesPolicy'));
const LazyNotFound = React.lazy(() => import('./pages/NotFound'));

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
  const { t } = useTranslation();
  const {
    News = LazyNews,
    DonorFunnel = LazyDonorFunnel,
    EventFunnel = LazyEventFunnel,
    CiviCrmFunnel = LazyCiviCrmFunnel,
    PrivacyPolicy = LazyPrivacyPolicy,
    CookiesPolicy = LazyCookiesPolicy,
    NotFound = LazyNotFound,
  } = pages;

  React.useEffect(() => {
    initializeConsent();
  }, []);

  const routes = (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/news" element={<News initialPosts={initialPosts} />} />
      <Route path="/news/:id" element={<News initialPosts={initialPosts} />} />
      <Route path="/donor-funnel" element={<DonorFunnel />} />
      <Route path="/event-funnel" element={<EventFunnel />} />
      <Route path="/fundaciones-barcelona" element={<CiviCrmFunnel />} />
      <Route path="/privacidad" element={<PrivacyPolicy />} />
      <Route path="/cookies" element={<CookiesPolicy />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );

  return (
    <div className="d-flex flex-column min-vh-100">
      <a href="#main-content" className="skip-link">
        {t('a11y.skipToContent', 'Saltar al contenido principal')}
      </a>
      <Navigation />
      <main id="main-content" tabIndex={-1} className="flex-grow-1">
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
