import React from 'react';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from '../src/App';
import News from '../src/pages/News';
import DonorFunnel from '../src/pages/DonorFunnel';
import EventFunnel from '../src/pages/EventFunnel';
import CiviCrmFunnel from '../src/pages/CiviCrmFunnel';
import PrivacyPolicy from '../src/pages/PrivacyPolicy';
import CookiesPolicy from '../src/pages/CookiesPolicy';
import NotFound from '../src/pages/NotFound';
import { ThemeProvider } from '../src/context/ThemeContext';
import { translationOptions } from '../src/translations';
import { SUPPORTED_LANGS } from '../src/utils/localePath';

const ssrPages = {
  News,
  DonorFunnel,
  EventFunnel,
  CiviCrmFunnel,
  PrivacyPolicy,
  CookiesPolicy,
  NotFound,
};

export async function createPageRenderer() {
  const instances = {};

  for (const lang of SUPPORTED_LANGS) {
    const i18n = createInstance();
    await i18n.init({ ...translationOptions, lng: lang });
    instances[lang] = i18n;
  }

  return (route, lang = 'es', initialPosts) => renderToString(
    <I18nextProvider i18n={instances[lang] || instances.es}>
      <ThemeProvider>
        <StaticRouter location={route}>
          <App prerender initialPosts={initialPosts} pages={ssrPages} />
        </StaticRouter>
      </ThemeProvider>
    </I18nextProvider>
  );
}
