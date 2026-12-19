import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Hero from './Hero';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

describe('Hero Component', () => {
  const renderHero = () => {
    return render(
      <MemoryRouter>
        <Hero />
      </MemoryRouter>
    );
  };

  it('renders the main title', () => {
    renderHero();
    const titleElement = screen.getByRole('heading', { level: 1, name: 'hero.title hero.accent' });
    expect(titleElement).toBeInTheDocument();
  });

  it('renders the subtitle with translation key', () => {
    renderHero();
    const subtitleElement = screen.getByText('hero.subtitle');
    expect(subtitleElement).toBeInTheDocument();
  });

  it('renders the call-to-action button with translation key and correct link', () => {
    renderHero();
    const buttonElement = screen.getByRole('link', { name: 'hero.cta' });
    expect(buttonElement).toBeInTheDocument();
    expect(buttonElement).toHaveAttribute('href', '/#contact');
  });

  it('renders the interactive donor flow visual and highlights paths on quick-link hover', () => {
    const { container } = renderHero();
    const visual = screen.getByRole('region', { name: 'hero.flow.ariaLabel' });
    expect(visual).toBeInTheDocument();

    const paymentsLink = screen.getByRole('link', { name: /hero\.needs\.payments/ });
    fireEvent.mouseEnter(paymentsLink);
    expect(container.querySelector('[data-flow-group="payments"]')).toHaveClass('is-highlighted');
    expect(container.querySelector('[data-flow-group="modelo182"]')).not.toHaveClass('is-highlighted');

    fireEvent.mouseLeave(paymentsLink);
    expect(container.querySelector('[data-flow-group="payments"]')).not.toHaveClass('is-highlighted');

    const modeloLink = screen.getByRole('link', { name: /hero\.needs\.modelo182/ });
    fireEvent.focus(modeloLink);
    expect(container.querySelector('[data-flow-group="modelo182"]')).toHaveClass('is-highlighted');
  });
});
