# SmallPush

Website for **SmallPush** (`https://smallpush.org`), built with React, Vite, and static prerendering for GitHub Pages.

## Stack

- React 19 + Vite 7 + React Router 7 (`BrowserRouter`)
- Internationalization with `i18next` / `react-i18next` (`es`, `en`, `ca`)
- Custom editorial CSS (no Bootstrap or icon CDN) with inline SVG icons (`src/components/Icon.jsx`)
- Markdown guides loaded on demand from `public/notices/` with dynamic Mermaid rendering
- Static HTML prerendering (`scripts/prerender-routes.js`) and sitemap generation (`scripts/generate-sitemap.js`)
- Testing with Vitest + Testing Library + jsdom, linting with ESLint

## Key Commands

- `npm ci` — Install dependencies cleanly
- `npm run dev` — Start local Vite dev server
- `npm run lint` — Run ESLint
- `npm run test` — Run all Vitest unit/component tests
- `npm run check` — Run `lint` and `test`
- `npm run sitemap` — Regenerate `public/sitemap.xml` from `src/data/notices.js`
- `npm run build` — Regenerate sitemap, build `dist/`, and prerender static HTML routes

> On Node 26, prefix test commands with `NODE_OPTIONS=--no-experimental-webstorage` so jsdom provides `localStorage`.

Enable the repository pre-commit hook once per clone:

```bash
git config --local core.hooksPath .githooks
```

## Environment Variables

See `.env.example` for supported variables:

- `VITE_FORMSPREE_ID` — Formspree form ID used by the contact forms
- `VITE_GA_MEASUREMENT_ID` — GA4 measurement ID (loaded only after explicit cookie consent)
- `VITE_BOOKING_URL` — Optional HTTPS booking link displayed beside the contact form

## Content & Deployment

- Guides are declared in `src/data/notices.js` with base Markdown files in `public/notices/` (and optional `es_` / `ca_` localized files).
- Run `npm run sitemap` after adding or removing routes/guides (checked by `src/data/sitemap.test.js`).
- `.github/workflows/ci.yml` runs `npm run check` and `npm run build` on pushes and PRs to `main`.
- `.github/workflows/deploy.yml` builds and deploys `dist/` to GitHub Pages on tag pushes (`*`) and manual dispatch.
