import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { notices } from '../src/data/notices.js';
import { SUPPORTED_LANGS, localizePath, getAlternateUrls } from '../src/utils/localePath.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'https://smallpush.org';
const PUBLIC_DIR = path.join(__dirname, '../public');

const latestNoticeDate = notices.reduce(
  (latest, notice) => (notice.date > latest ? notice.date : latest),
  '2026-01-01',
);

const staticRoutes = [
  { path: '/', lastmod: '2026-12-19', priority: '1.0', changefreq: 'weekly' },
  { path: '/donor-funnel', lastmod: '2026-12-19', priority: '0.8', changefreq: 'weekly' },
  { path: '/event-funnel', lastmod: '2026-12-19', priority: '0.8', changefreq: 'weekly' },
  { path: '/fundaciones-barcelona', lastmod: '2026-12-19', priority: '0.8', changefreq: 'weekly' },
  { path: '/news', lastmod: latestNoticeDate, priority: '0.8', changefreq: 'weekly' },
  { path: '/privacidad', lastmod: '2026-12-19', priority: '0.5', changefreq: 'yearly' },
  { path: '/cookies', lastmod: '2026-12-19', priority: '0.5', changefreq: 'yearly' },
];

const dynamicRoutes = notices.map((notice) => ({
  path: `/news/${notice.id}`,
  lastmod: notice.date,
  priority: '0.8',
  changefreq: 'weekly',
}));

const baseRoutes = [...staticRoutes, ...dynamicRoutes];

const entries = baseRoutes.flatMap(({ path: basePath, lastmod, priority, changefreq }) => {
  const alternates = getAlternateUrls(basePath, BASE_URL);
  const alternateTags = Object.entries(alternates)
    .map(([hreflang, href]) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}" />`)
    .join('\n');

  return SUPPORTED_LANGS.map((lang) => {
    const localized = localizePath(basePath, lang);
    const loc = localized === '/' ? BASE_URL : `${BASE_URL}${localized}`;
    return `
  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
${alternateTags}
  </url>`;
  });
});

const sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>`;

if (!fs.existsSync(PUBLIC_DIR)) {
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });
}

const sitemapPath = path.join(PUBLIC_DIR, 'sitemap.xml');
fs.writeFileSync(sitemapPath, sitemapContent);

console.log(`Sitemap generated successfully at ${sitemapPath}`);
console.log(`Total URLs: ${entries.length}`);
