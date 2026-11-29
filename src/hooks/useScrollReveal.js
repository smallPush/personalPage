import { useEffect, useRef } from 'react';

const useScrollReveal = (options = {}) => {
  const ref = useRef(null);
  const { root = null, rootMargin = '0px', threshold = 0.1, triggerOnce = true } = options;

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined' ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    if (element.getBoundingClientRect().top >= window.innerHeight) {
      element.classList.add('reveal-pending');
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('reveal-pending');
        if (triggerOnce) {
          observer.unobserve(entry.target);
        }
      } else if (!triggerOnce) {
        entry.target.classList.add('reveal-pending');
      }
    }, { root, rootMargin, threshold });

    observer.observe(element);

    return () => {
      observer.unobserve(element);
      element.classList.remove('reveal-pending');
    };
  }, [root, rootMargin, threshold, triggerOnce]);

  return ref;
};

export default useScrollReveal;
