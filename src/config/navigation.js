export const NAV_LINKS = [
  {
    type: 'link',
    to: '/',
    labelKey: 'navigation.home',
    isActive: (location) => location.pathname === '/' && !location.hash,
    scrollToTop: true,
  },
  {
    type: 'hash',
    to: '/#services',
    labelKey: 'navigation.services',
    isActive: (location) => location.pathname === '/' && location.hash === '#services',
  },
  {
    type: 'hash',
    to: '/#quote',
    labelKey: 'navigation.quote',
    isActive: (location) => location.pathname === '/' && location.hash === '#quote',
  },
  {
    type: 'link',
    to: '/fundaciones-barcelona',
    labelKey: 'navigation.foundations',
    fallback: 'Foundations',
    isActive: (location) => location.pathname === '/fundaciones-barcelona',
  },
  {
    type: 'link',
    to: '/news',
    labelKey: 'navigation.notices',
    fallback: 'Guides',
    isActive: (location) => location.pathname.startsWith('/news'),
  },
  {
    type: 'hash',
    to: '/#contact',
    labelKey: 'navigation.contact',
    isActive: (location) => location.pathname === '/' && location.hash === '#contact',
  },
];
