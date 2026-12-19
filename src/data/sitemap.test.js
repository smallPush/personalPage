import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { notices } from './notices';

function articleUrls(xml) {
  const sitemap = new DOMParser().parseFromString(xml, 'application/xml');
  return Array.from(sitemap.querySelectorAll('loc'), loc => loc.textContent.trim())
    .filter(url => url.includes('/news/'))
    .sort();
}

it('ignores the news index and keeps duplicate article URLs visible', () => {
  const url = 'https://smallpush.org/news/example';
  const xml = `<urlset><url><loc>https://smallpush.org/news</loc></url>
    <url><loc>${url}</loc></url><url><loc>${url}</loc></url></urlset>`;
  expect(articleUrls(xml)).toEqual([url, url]);
});

it('lists every news article exactly once at its clean URL', () => {
  const urls = articleUrls(readFileSync('public/sitemap.xml', 'utf8'));
  const expected = notices.map(({ id }) => `https://smallpush.org/news/${id}`);
  expect(urls, 'Run npm run sitemap after changing notices. Convention: AGENTS.md')
    .toEqual(expected.sort());
});
