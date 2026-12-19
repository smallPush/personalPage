# AGENTS.md

## Repo At A Glance
- Vite + React SPA, routed with `BrowserRouter` (`src/main.jsx`), so route URLs use clean paths (`/news`, `/donor-funnel`) with GitHub Pages SPA fallback (`public/404.html`).
- Main app wiring is in `src/App.jsx`. The build renders route content in Spanish into static HTML using `scripts/prerender-routes.js`.
- `README.md` is boilerplate from Vite; rely on scripts/config as source of truth.

## Commands That Matter
- Install: `npm ci`
- Dev server: `npm run dev`
- Build: `npm run build`
- Check before deployment: `npm run check` (lint and tests)
- Lint: `npm run lint`
- Tests (all): `npm run test` (Vitest + jsdom)
- Single test file: `npx vitest run src/path/to/file.test.jsx`
- Regenerate sitemap after changing notices/routes: `npm run sitemap`

## Testing / Tooling Quirks
- CI uses Node 20. On Node 26, use `NODE_OPTIONS=--no-experimental-webstorage npm run check` so jsdom provides localStorage.
- Vitest setup file is `src/setupTests.js` (configured in `vite.config.js`).
- There is also `src/test/setup.js`, but it is not referenced by Vitest config.
- Some tests stub Vite env vars (`vi.stubEnv(...)`), so keep env-dependent logic in `import.meta.env` form.

## Content + Routing Gotchas
- News content is metadata + markdown:
  - Metadata: `src/data/notices.js`
  - Markdown bodies: `public/notices/*.md`
- Notices loader in `src/components/Notices.jsx` loads Markdown on demand and uses locale prefixes (`es_`, `ca_`) with fallback to the base file.
- Keep `notices.js` IDs/filenames aligned with markdown filenames, or posts/sitemap routes will break.
  - Enforced by: Vitest · src/data/noticeFiles.test.js (base Markdown file for each notice)
- Sitemap generator (`scripts/generate-sitemap.js`) builds clean URLs (`https://smallpush.org/...`) from `notices.js` IDs.
  - Enforced by: Vitest · src/data/sitemap.test.js (published article URLs in public/sitemap.xml)

## Environment + Deploy Facts
- Both contact forms submit to Formspree via `src/hooks/useContactSubmit.js`. Use the public form ID as `VITE_FORMSPREE_ID`. Configure delivery, validation, and spam protection in the Formspree dashboard.
- Confirmed submissions emit GA4 `generate_lead` events with the known page path and topic after analytics consent. Register `contact_origin` and `contact_topic` as event-scoped custom dimensions to report on them.
- Analytics tag in `index.html` uses `%VITE_GA_MEASUREMENT_ID%`.
- GitHub Pages deploy workflow is `.github/workflows/deploy.yml`; it runs on tag pushes (`'*'`) and manual dispatch, then builds and deploys `dist/`.

## Releases & Development Workflow
- Every time a new development, publication, or feature is finished, make a new release:
  1. Bump the version in `package.json` (and regenerate sitemap / update `llms.txt` if applicable).
  2. Run verification (`npm run lint`, `npm run test`, `npm run build`).
  3. Commit the changes with an appropriate message.
  4. Create a git tag matching the version (e.g. `git tag X.Y.Z`).
  5. Push the commit and tags to origin (`git push origin main --tags`) to trigger the automated deployment workflow.

## Web Design Criteria
- Favor professional clarity over decorative effects: high contrast text, predictable spacing, and obvious hierarchy.
- Keep navigation readability first: links must stay legible in desktop and mobile states (default, hover, active, expanded menu).
- Use purposeful typography and restrained color accents; avoid low-contrast neon/glow-heavy combinations.
- Preserve responsive behavior on both desktop and mobile when changing layouts, spacing, or component skins.
- Prefer subtle depth (soft gradients/shadows) instead of heavy glassmorphism when it reduces readability.
