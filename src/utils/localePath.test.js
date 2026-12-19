import { describe, it, expect } from 'vitest';
import {
  normalizeLang,
  getLangFromPath,
  stripLangPrefix,
  localizePath,
  getAlternateUrls,
} from './localePath';

describe('localePath utilities', () => {
  it('normalizes language codes safely', () => {
    expect(normalizeLang('ca-ES')).toBe('ca');
    expect(normalizeLang('en-US')).toBe('en');
    expect(normalizeLang('es-ES')).toBe('es');
    expect(normalizeLang('fr')).toBe('es');
    expect(normalizeLang(undefined)).toBe('es');
  });

  it('detects language from pathname boundaries only', () => {
    expect(getLangFromPath('/ca')).toBe('ca');
    expect(getLangFromPath('/ca/news')).toBe('ca');
    expect(getLangFromPath('/en')).toBe('en');
    expect(getLangFromPath('/en/donor-funnel')).toBe('en');
    expect(getLangFromPath('/cat')).toBe('es');
    expect(getLangFromPath('/english')).toBe('es');
    expect(getLangFromPath('/')).toBe('es');
  });

  it('strips locale prefixes and trailing slashes', () => {
    expect(stripLangPrefix('/ca')).toBe('/');
    expect(stripLangPrefix('/ca/')).toBe('/');
    expect(stripLangPrefix('/ca/news/')).toBe('/news');
    expect(stripLangPrefix('/en/news/guide')).toBe('/news/guide');
    expect(stripLangPrefix('/cat')).toBe('/cat');
    expect(stripLangPrefix('/')).toBe('/');
  });

  it('localizes paths idempotently while keeping queries and hashes', () => {
    expect(localizePath('/', 'es')).toBe('/');
    expect(localizePath('/', 'ca')).toBe('/ca');
    expect(localizePath('/', 'en')).toBe('/en');
    expect(localizePath('/news', 'ca')).toBe('/ca/news');
    expect(localizePath('/ca/news', 'en')).toBe('/en/news');
    expect(localizePath('/en/news', 'es')).toBe('/news');
    expect(localizePath('/?tema=payments#contact', 'ca')).toBe('/ca?tema=payments#contact');
    expect(localizePath('/#services', 'en')).toBe('/en#services');
    expect(localizePath('#contact', 'ca')).toBe('#contact');
    expect(localizePath('/ca/news/', 'ca')).toBe('/ca/news');
  });

  it('builds alternate hreflang URLs without trailing slashes', () => {
    expect(getAlternateUrls('/', 'https://smallpush.org')).toEqual({
      es: 'https://smallpush.org',
      ca: 'https://smallpush.org/ca',
      en: 'https://smallpush.org/en',
      'x-default': 'https://smallpush.org',
    });

    expect(getAlternateUrls('/en/news/civicrm-tuning/', 'https://smallpush.org')).toEqual({
      es: 'https://smallpush.org/news/civicrm-tuning',
      ca: 'https://smallpush.org/ca/news/civicrm-tuning',
      en: 'https://smallpush.org/en/news/civicrm-tuning',
      'x-default': 'https://smallpush.org/news/civicrm-tuning',
    });
  });
});
