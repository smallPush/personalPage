import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { notices } from '../src/data/notices.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'https://smallpush.org';
const PUBLIC_DIR = path.join(__dirname, '../public');

const latestNoticeDate = notices.reduce(
  (latest, notice) => (notice.date > latest ? notice.date : latest),
  '2026-01-01',
);

const staticRoutes = [
  { path: '/', lastmod: '2026-12-19', priority: '1.0' },
  { path: '/donor-funnel', lastmod: '2026-12-19', priority: '0.8' },
  { path: '/event-funnel', lastmod: '2026-12-19', priority: '0.8' },
  { path: '/fundaciones-barcelona', lastmod: '2026-12-19', priority: '0.8' },
  { path: '/news', lastmod: latestNoticeDate, priority: '0.8' },
  { path: '/privacidad', lastmod: '2026-12-19', priority: '0.5' },
  { path: '/cookies', lastmod: '2026-12-19', priority: '0.5' },
];

const dynamicRoutes = notices.map((notice) => ({
  path: `/news/${notice.id}`,
  lastmod: notice.date,
  priority: '0.8',
}));

const routes = [...staticRoutes, ...dynamicRoutes];

const sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(({ path: routePath, lastmod, priority }) => `
  <url>
    <loc>${routePath === '/' ? BASE_URL : `${BASE_URL}${routePath}`}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${routePath === '/privacidad' || routePath === '/cookies' ? 'yearly' : 'weekly'}</changefreq>
    <priority>${priority}</priority>
  </url>
`).join('')}
</urlset>`;

if (!fs.existsSync(PUBLIC_DIR)) {
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });
}

const sitemapPath = path.join(PUBLIC_DIR, 'sitemap.xml');
fs.writeFileSync(sitemapPath, sitemapContent);

console.log(`Sitemap generated successfully at ${sitemapPath}`);
console.log(`Total URLs: ${routes.length}`);
