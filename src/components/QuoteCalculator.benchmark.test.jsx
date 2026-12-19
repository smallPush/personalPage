import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import QuoteCalculator from './QuoteCalculator';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key, options) => {
      if (options && typeof options === 'object' && options.returnObjects) {
        return ['Deliverable 1', 'Deliverable 2'];
      }
      if (options && typeof options === 'object' && options.defaultValue) {
        return options.defaultValue;
      }
      return key;
    },
  }),
}));

vi.mock('react-router-hash-link', () => ({
  // eslint-disable-next-line no-unused-vars
  HashLink: ({ children, smooth, to, ...props }) => <a href={to} {...props}>{children}</a>,
}));

describe('QuoteCalculator Benchmark', () => {
  it('measures performance of repeated package selection clicks', () => {
    const ITERATIONS = 300;
    const listener = (event) => event.preventDefault();

    render(
      <BrowserRouter>
        <QuoteCalculator />
      </BrowserRouter>
    );

    const packageLinks = screen.getAllByRole('link', { name: /quote\.cta/i });
    packageLinks.forEach((link) => link.addEventListener('click', listener));

    const startTime = performance.now();

    for (let i = 0; i < ITERATIONS; i++) {
      fireEvent.click(packageLinks[i % packageLinks.length]);
    }

    const duration = performance.now() - startTime;

    packageLinks.forEach((link) => link.removeEventListener('click', listener));
    expect(duration).toBeGreaterThan(0);
    cleanup();
  }, 10000);
});
