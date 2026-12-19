import { useEffect } from 'react';
import { getAlternateUrls } from './localePath';

function normalizeCanonicalUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl, window.location.origin);
    parsed.search = '';
    parsed.hash = '';
    const pathname = parsed.pathname.replace(/\/+$/, '');
    parsed.pathname = pathname || '/';
    return {
      canonical: pathname ? `${parsed.origin}${pathname}` : parsed.origin,
      origin: parsed.origin,
      pathname: parsed.pathname,
    };
  } catch {
    return { canonical: rawUrl, origin: null, pathname: null };
  }
}

/**
 * Custom hook to manage SEO tags (title, description, canonical, hreflang, robots, OG, Twitter).
 * @param {string} title - The title of the page.
 * @param {string} description - The meta description of the page.
 */
const useSeo = (title, description, options = {}) => {
  const {
    keywords,
    image,
    url,
    type = 'website',
    robots = 'index, follow',
    siteName = 'SmallPush',
    twitterCard = 'summary_large_image',
  } = options;

  useEffect(() => {
    if (title) {
      document.title = title;
    }

    const updateMetaTag = (name, content, isProperty = false) => {
      if (!content) return;
      const attr = isProperty ? 'property' : 'name';

      let tag = document.head.querySelector(`meta[${attr}="${name}"]`);

      if (tag) {
        if (tag.getAttribute('content') !== content) {
          tag.setAttribute('content', content);
        }
      } else {
        tag = document.createElement('meta');
        tag.setAttribute(attr, name);
        tag.setAttribute('content', content);
        document.head.appendChild(tag);
      }
    };

    const updateCanonical = (canonicalHref) => {
      if (!canonicalHref) return;
      let link = document.head.querySelector('link[rel="canonical"]');
      if (link) {
        if (link.getAttribute('href') !== canonicalHref) {
          link.setAttribute('href', canonicalHref);
        }
      } else {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        link.setAttribute('href', canonicalHref);
        document.head.appendChild(link);
      }
    };

    const updateAlternates = (origin, pathname, isNoIndex) => {
      if (isNoIndex || !origin || !pathname) {
        document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
        return;
      }

      const alternates = getAlternateUrls(pathname, origin);
      Object.entries(alternates).forEach(([hreflang, href]) => {
        let link = document.head.querySelector(`link[rel="alternate"][hreflang="${hreflang}"]`);
        if (link) {
          if (link.getAttribute('href') !== href) {
            link.setAttribute('href', href);
          }
        } else {
          link = document.createElement('link');
          link.setAttribute('rel', 'alternate');
          link.setAttribute('hreflang', hreflang);
          link.setAttribute('href', href);
          document.head.appendChild(link);
        }
      });
    };

    const isNoIndex = typeof robots === 'string' && robots.includes('noindex');
    const canonicalInfo = url ? normalizeCanonicalUrl(url) : null;
    const canonicalUrl = canonicalInfo?.canonical;

    // Standard Meta Tags
    updateMetaTag('description', description);
    updateMetaTag('keywords', keywords);
    updateMetaTag('robots', robots);
    if (canonicalUrl) updateCanonical(canonicalUrl);
    if (isNoIndex || canonicalInfo) {
      updateAlternates(canonicalInfo?.origin, canonicalInfo?.pathname, isNoIndex);
    }

    // Open Graph
    updateMetaTag('og:title', title, true);
    updateMetaTag('og:description', description, true);
    updateMetaTag('og:type', type, true);
    updateMetaTag('og:site_name', siteName, true);

    let fullImageUrl = image;
    if (image && image.startsWith('/')) {
      fullImageUrl = `${window.location.origin}${image}`;
    }

    if (fullImageUrl) updateMetaTag('og:image', fullImageUrl, true);
    if (canonicalUrl) updateMetaTag('og:url', canonicalUrl, true);

    // Twitter
    updateMetaTag('twitter:card', twitterCard);
    updateMetaTag('twitter:title', title);
    updateMetaTag('twitter:description', description);
    if (canonicalUrl) updateMetaTag('twitter:url', canonicalUrl);
    if (fullImageUrl) updateMetaTag('twitter:image', fullImageUrl);

  }, [title, description, keywords, image, url, type, robots, siteName, twitterCard]);
};

export default useSeo;
