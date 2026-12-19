import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import Home from './pages/Home';
import News from './pages/News';
import DonorFunnel from './pages/DonorFunnel';
import EventFunnel from './pages/EventFunnel';
import CiviCrmFunnel from './pages/CiviCrmFunnel';
import PrivacyPolicy from './pages/PrivacyPolicy';
import CookiesPolicy from './pages/CookiesPolicy';
import CookieBanner from './components/CookieBanner';
import { initializeConsent } from './utils/cookieConsent';

function App({ initialPosts, prerender = false }) {
  React.useEffect(() => {
    initializeConsent();
  }, []);

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navigation />
      <main className="flex-grow-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/news" element={<News initialPosts={initialPosts} />} />
          <Route path="/news/:id" element={<News initialPosts={initialPosts} />} />
          <Route path="/donor-funnel" element={<DonorFunnel />} />
          <Route path="/event-funnel" element={<EventFunnel />} />
          <Route path="/fundaciones-barcelona" element={<CiviCrmFunnel />} />
          <Route path="/privacidad" element={<PrivacyPolicy />} />
          <Route path="/cookies" element={<CookiesPolicy />} />
        </Routes>
      </main>
      <Footer />
      {!prerender && <CookieBanner />}
    </div>
  );
}

export default App;
