import React from 'react';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from '../src/App';
import { ThemeProvider } from '../src/context/ThemeContext';
import { translationOptions } from '../src/translations';

export async function createPageRenderer() {
  const i18n = createInstance();
  await i18n.init({ ...translationOptions, lng: 'es' });

  return (route, initialPosts) => renderToString(
    <I18nextProvider i18n={i18n}>
      <ThemeProvider>
        <StaticRouter location={route}>
          <App prerender initialPosts={initialPosts} />
        </StaticRouter>
      </ThemeProvider>
    </I18nextProvider>
  );
}
