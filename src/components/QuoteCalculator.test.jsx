import { render, screen, fireEvent } from '@testing-library/react';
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
  HashLink: ({ children, to, ...props }) => {
    const { smooth: _smooth, ...rest } = props;
    return <a href={to} {...rest}>{children}</a>;
  },
}));

describe('QuoteCalculator (Fixed-scope packages)', () => {
  it('renders the three closed packages with titles, prices, and contact links', () => {
    render(
      <BrowserRouter>
        <QuoteCalculator />
      </BrowserRouter>
    );

    ['audit', 'payments', 'implementation'].forEach((id) => {
      expect(screen.getByRole('heading', { level: 3, name: `quote.packages.${id}.title` })).toBeInTheDocument();
      expect(screen.getByText(`quote.packages.${id}.price`)).toBeInTheDocument();
    });

    const packageLinks = screen.getAllByRole('link', { name: /quote\.cta/i });
    expect(packageLinks).toHaveLength(3);
    packageLinks.forEach((link) => {
      expect(link).toHaveAttribute('href', '#contact');
    });

    expect(screen.getByRole('link', { name: /quote\.custom\.cta/i })).toHaveAttribute('href', '#contact');
  });

  it('dispatches prefill-contact with package message and topic on click', () => {
    const events = [];
    const listener = (event) => events.push(event.detail);
    window.addEventListener('prefill-contact', listener);

    render(
      <BrowserRouter>
        <QuoteCalculator />
      </BrowserRouter>
    );

    const packageLinks = screen.getAllByRole('link', { name: /quote\.cta/i });
    fireEvent.click(packageLinks[0]);
    fireEvent.click(packageLinks[1]);
    fireEvent.click(packageLinks[2]);

    window.removeEventListener('prefill-contact', listener);

    expect(events).toHaveLength(3);
    expect(events[0].topic).toBe('modelo182');
    expect(events[0].message).toContain('quote.packages.audit.title');
    expect(events[1].topic).toBe('payments');
    expect(events[1].message).toContain('quote.packages.payments.title');
    expect(events[2].topic).toBe('memberships');
    expect(events[2].message).toContain('quote.packages.implementation.title');
  });
});
