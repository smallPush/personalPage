/* global process */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer } from 'vite';
import { notices } from '../src/data/notices.js';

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
const spanish = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/locales/es.json'), 'utf8'));

function readSpanishNotice(notice) {
  const localizedFile = path.join(noticesDir, `es_${notice.filename}`);
  const filename = fs.existsSync(localizedFile) ? localizedFile : path.join(noticesDir, notice.filename);
  return fs.readFileSync(filename, 'utf8');
}

const staticRouteMeta = {
  '/': {
    ...spanish.seo.home,
    image: `${BASE_URL}/images/consulting-team.webp`,
  },
  '/donor-funnel': {
    ...spanish.donorFunnel.seo,
    image: `${BASE_URL}/images/donor-team.webp`,
  },
  '/event-funnel': {
    ...spanish.eventFunnel.seo,
  },
  '/fundaciones-barcelona': {
    ...spanish.civiFunnelBcn.seo,
  },
  '/news': {
    title: spanish.notices.seoTitle,
    description: spanish.notices.seoDescription,
    keywords: spanish.notices.seoKeywords,
  },
  '/privacidad': {
    ...spanish.privacy.seo,
  },
  '/cookies': {
    ...spanish.cookiesPolicy.seo,
  },
};

const escapeHtml = (str = '') =>
  str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

function generateHtmlForRoute(route, meta, body, noticeData = null) {
  let html = baseHtml.replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
  const fullUrl = route === '/' ? BASE_URL : `${BASE_URL}${route}`;
  const title = meta.title;
  const description = meta.description;
  const keywords = meta.keywords || '';
  const imageUrl = meta.image || `${BASE_URL}/logo.png`;
  const ogType = noticeData ? 'article' : 'website';

  // Update Title
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);

  // Update or insert canonical
  if (html.includes('<link rel="canonical"')) {
    html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${fullUrl}" />`);
  } else {
    html = html.replace('</head>', `  <link rel="canonical" href="${fullUrl}" />\n</head>`);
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
    `<meta property="og:type" content="${ogType}" />`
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

  // Remove SPA redirect script on prerendered pages so they don't loop or redirect
  // when loaded directly from their respective path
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
  // Write both <route>.html (served directly without 301 on GitHub Pages)
  // and <route>/index.html (so trailing-slash URLs also work).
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
  const posts = Object.fromEntries(notices.map((notice) => [notice.id, readSpanishNotice(notice)]));

  for (const [route, meta] of Object.entries(staticRouteMeta)) {
    const body = renderPage(route);
    writeRoute(route, generateHtmlForRoute(route, meta, body));
  }

  for (const notice of notices) {
    const route = `/news/${notice.id}`;
    const meta = {
      title: notice.seoTitle?.es || notice.seoTitle?.en || `${notice.id} - SmallPush`,
      description: notice.seoDescription?.es || notice.seoDescription?.en || '',
      keywords: notice.keywords?.es || notice.keywords?.en || '',
      image: `${BASE_URL}/logo.png`,
    };
    const body = renderPage(route, { [notice.id]: posts[notice.id] });
    writeRoute(route, generateHtmlForRoute(route, meta, body, notice));
  }
} finally {
  await vite.close();
}
