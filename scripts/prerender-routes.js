/* global process */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer } from 'vite';
import { notices } from '../src/data/notices.js';
import { SUPPORTED_LANGS, localizePath, getAlternateUrls } from '../src/utils/localePath.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'https://smallpush.org';
const DIST_DIR = path.join(__dirname, '../dist');

if (!fs.existsSync(DIST_DIR)) {
  console.error('Error: dist directory does not exist. Run vite build first.');
  process.exit(1);
}

const templatePath = path.join(DIST_DIR, 'index.html');
if (!fs.existsSync(templatePath)) {
  console.error('Error: dist/index.html not found.');
  process.exit(1);
}

const baseHtml = fs.readFileSync(templatePath, 'utf8')
  .replace(/(<div id="root">)[\s\S]*?(<\/div>\s*<\/body>)/, '$1$2');
const noticesDir = path.join(__dirname, '../public/notices');
const locales = Object.fromEntries(
  SUPPORTED_LANGS.map((lang) => [
    lang,
    JSON.parse(fs.readFileSync(path.join(__dirname, `../src/locales/${lang}.json`), 'utf8')),
  ]),
);

const OG_LOCALES = {
  es: 'es_ES',
  ca: 'ca_ES',
  en: 'en_US',
};

function readLocalizedNotice(notice, lang) {
  if (lang === 'en') {
    return fs.readFileSync(path.join(noticesDir, notice.filename), 'utf8');
  }
  const localizedFile = path.join(noticesDir, `${lang}_${notice.filename}`);
  const filename = fs.existsSync(localizedFile) ? localizedFile : path.join(noticesDir, notice.filename);
  return fs.readFileSync(filename, 'utf8');
}

function getStaticRouteMeta(lang) {
  const dict = locales[lang];
  return {
    '/': {
      ...dict.seo.home,
      image: `${BASE_URL}/images/consulting-team.webp`,
    },
    '/donor-funnel': {
      ...dict.donorFunnel.seo,
      image: `${BASE_URL}/images/donor-team.webp`,
    },
    '/event-funnel': {
      ...dict.eventFunnel.seo,
    },
    '/fundaciones-barcelona': {
      ...dict.civiFunnelBcn.seo,
    },
    '/news': {
      title: dict.notices.seoTitle,
      description: dict.notices.seoDescription,
      keywords: dict.notices.seoKeywords,
    },
    '/privacidad': {
      ...dict.privacy.seo,
    },
    '/cookies': {
      ...dict.cookiesPolicy.seo,
    },
  };
}

const escapeHtml = (str = '') =>
  str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

function generateHtmlForRoute(route, meta, body, { lang = 'es', noticeData = null } = {}) {
  let html = baseHtml.replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
  const fullUrl = route === '/' ? BASE_URL : `${BASE_URL}${route}`;
  const title = meta.title;
  const description = meta.description;
  const keywords = meta.keywords || '';
  const imageUrl = meta.image || `${BASE_URL}/logo.png`;
  const ogType = noticeData ? 'article' : 'website';
  const alternates = getAlternateUrls(route, BASE_URL);
  const hreflangTags = Object.entries(alternates)
    .map(([hreflang, href]) => `  <link rel="alternate" hreflang="${hreflang}" href="${href}" />`)
    .join('\n');

  // Update HTML lang
  html = html.replace(/<html lang="[^"]*">/i, `<html lang="${lang}">`);

  // Update Title
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);

  // Update or insert canonical + hreflang alternates
  const canonicalBlock = `<link rel="canonical" href="${fullUrl}" />\n${hreflangTags}`;
  if (html.includes('<link rel="canonical"')) {
    html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/i, canonicalBlock);
  } else {
    html = html.replace('</head>', `  ${canonicalBlock}\n</head>`);
  }

  // Update Meta Description
  html = html.replace(
    /<meta name="description"[\s\S]*?content="[\s\S]*?"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(description)}" />`
  );

  // Update Meta Keywords
  html = html.replace(
    /<meta name="keywords"[\s\S]*?content="[\s\S]*?"\s*\/?>/i,
    `<meta name="keywords" content="${escapeHtml(keywords)}" />`
  );

  // Update Open Graph
  html = html.replace(
    /<meta property="og:type"[\s\S]*?content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:type" content="${ogType}" />\n  <meta property="og:locale" content="${OG_LOCALES[lang] || 'es_ES'}" />`
  );
  html = html.replace(
    /<meta property="og:title"[\s\S]*?content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta property="og:description"[\s\S]*?content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta property="og:url"[\s\S]*?content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:url" content="${fullUrl}" />`
  );
  html = html.replace(
    /<meta property="og:image"[\s\S]*?content="[\s\S]*?"\s*\/?>/i,
    `<meta property="og:image" content="${imageUrl}" />`
  );

  // Update Twitter Cards (standard name attribute)
  html = html.replace(
    /<meta (?:name|property)="twitter:title"[\s\S]*?content="[\s\S]*?"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta (?:name|property)="twitter:description"[\s\S]*?content="[\s\S]*?"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta (?:name|property)="twitter:url"[\s\S]*?content="[\s\S]*?"\s*\/?>/i,
    `<meta name="twitter:url" content="${fullUrl}" />`
  );
  html = html.replace(
    /<meta (?:name|property)="twitter:image"[\s\S]*?content="[\s\S]*?"\s*\/?>/i,
    `<meta name="twitter:image" content="${imageUrl}" />`
  );

  // If this is a specific notice / article, inject Article JSON-LD with stable id
  if (noticeData) {
    const articleLd = {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": title,
      "description": description,
      "image": imageUrl,
      "datePublished": noticeData.date,
      "inLanguage": lang,
      "author": {
        "@type": "Organization",
        "name": "SmallPush",
        "url": BASE_URL
      },
      "publisher": {
        "@type": "Organization",
        "name": "SmallPush",
        "logo": {
          "@type": "ImageObject",
          "url": `${BASE_URL}/logo.png`
        }
      },
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": fullUrl
      }
    };

    const schemaSnippet = `\n  <script id="article-jsonld" type="application/ld+json">\n${JSON.stringify(articleLd, null, 2)}\n  </script>`;
    html = html.replace('</head>', `${schemaSnippet}\n</head>`);
  }

  // Remove SPA redirect script on prerendered sub-pages so they don't loop
  if (route !== '/') {
    html = html.replace(/<script type="text\/javascript">\s*\/\/ Single Page Apps for GitHub Pages[\s\S]*?<\/script>/i, '');
  }

  return html;
}

function writeRoute(route, html) {
  if (route === '/') {
    fs.writeFileSync(path.join(DIST_DIR, 'index.html'), html);
    console.log(`✓ Prerendered ${route}`);
    return;
  }

  const relative = route.slice(1);
  const flatFile = path.join(DIST_DIR, `${relative}.html`);
  fs.mkdirSync(path.dirname(flatFile), { recursive: true });
  fs.writeFileSync(flatFile, html);

  const targetDir = path.join(DIST_DIR, relative);
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html);
  console.log(`✓ Prerendered ${route}`);
}

const vite = await createServer({
  mode: 'production',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
});

try {
  const { createPageRenderer } = await vite.ssrLoadModule('/scripts/render-page.jsx');
  const renderPage = await createPageRenderer();

  for (const lang of SUPPORTED_LANGS) {
    const staticRouteMeta = getStaticRouteMeta(lang);

    for (const [baseRoute, meta] of Object.entries(staticRouteMeta)) {
      const route = localizePath(baseRoute, lang);
      const body = renderPage(route, lang);
      writeRoute(route, generateHtmlForRoute(route, meta, body, { lang }));
    }

    for (const notice of notices) {
      const route = localizePath(`/news/${notice.id}`, lang);
      const meta = {
        title: notice.seoTitle?.[lang] || notice.seoTitle?.en || `${notice.id} - SmallPush`,
        description: notice.seoDescription?.[lang] || notice.seoDescription?.en || '',
        keywords: notice.keywords?.[lang] || notice.keywords?.en || '',
        image: `${BASE_URL}/logo.png`,
      };
      const content = readLocalizedNotice(notice, lang);
      const body = renderPage(route, lang, { [notice.id]: content });
      writeRoute(route, generateHtmlForRoute(route, meta, body, { lang, noticeData: notice }));
    }
  }
} finally {
  await vite.close();
}
