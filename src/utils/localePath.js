export const SUPPORTED_LANGS = ['es', 'ca', 'en'];
export const DEFAULT_LANG = 'es';

const LANG_PREFIX_RE = /^\/(?:ca|en)(?=\/|$)/;

export function normalizeLang(lng = DEFAULT_LANG) {
  if (typeof lng !== 'string') return DEFAULT_LANG;
  const base = lng.toLowerCase().split('-')[0];
  if (base === 'ca') return 'ca';
  if (base === 'en') return 'en';
  return DEFAULT_LANG;
}

export function getLangFromPath(pathname = '/') {
  if (typeof pathname !== 'string') return DEFAULT_LANG;
  if (pathname === '/ca' || pathname.startsWith('/ca/')) return 'ca';
  if (pathname === '/en' || pathname.startsWith('/en/')) return 'en';
  return DEFAULT_LANG;
}

export function stripLangPrefix(pathname = '/') {
  if (typeof pathname !== 'string' || !pathname) return '/';
  const withoutPrefix = pathname.replace(LANG_PREFIX_RE, '');
  const trimmed = withoutPrefix.replace(/\/+$/, '');
  if (!trimmed) return '/';
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

export function localizePath(target = '/', lang = DEFAULT_LANG) {
  if (typeof target !== 'string' || !target) return '/';
  if (target.startsWith('#')) return target;

  let hash = '';
  let rest = target;
  const hashIndex = rest.indexOf('#');
  if (hashIndex !== -1) {
    hash = rest.slice(hashIndex);
    rest = rest.slice(0, hashIndex);
  }

  let query = '';
  const queryIndex = rest.indexOf('?');
  if (queryIndex !== -1) {
    query = rest.slice(queryIndex);
    rest = rest.slice(0, queryIndex);
  }

  const basePath = stripLangPrefix(rest || '/');
  const normLang = normalizeLang(lang);
  const prefixed = normLang === DEFAULT_LANG
    ? basePath
    : (basePath === '/' ? `/${normLang}` : `/${normLang}${basePath}`);

  return `${prefixed}${query}${hash}`;
}

export function getAlternateUrls(pathname = '/', origin = 'https://smallpush.org') {
  const baseOrigin = origin.replace(/\/+$/, '');
  const basePath = stripLangPrefix(pathname);
  const es = basePath === '/' ? baseOrigin : `${baseOrigin}${basePath}`;
  const ca = basePath === '/' ? `${baseOrigin}/ca` : `${baseOrigin}/ca${basePath}`;
  const en = basePath === '/' ? `${baseOrigin}/en` : `${baseOrigin}/en${basePath}`;

  return {
    es,
    ca,
    en,
    'x-default': es,
  };
}
