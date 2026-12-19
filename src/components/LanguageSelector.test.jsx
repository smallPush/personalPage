import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import LanguageSelector from './LanguageSelector';

const mockChangeLanguage = vi.fn();
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (_key, fallback) => fallback || _key,
    i18n: {
      changeLanguage: mockChangeLanguage,
      language: 'en',
    },
  }),
}));

function LocationDisplay() {
  const location = useLocation();
  return <span data-testid="location">{`${location.pathname}${location.search}${location.hash}`}</span>;
}

describe('LanguageSelector', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderSelector = (initialEntry = '/en/news') => render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <LanguageSelector />
      <LocationDisplay />
    </MemoryRouter>
  );

  it('renders correctly with accessible names and lang attributes', () => {
    renderSelector();
    expect(screen.getByRole('group', { name: 'Language selector' })).toBeInTheDocument();
    const enBtn = screen.getByRole('button', { name: 'English' });
    const esBtn = screen.getByRole('button', { name: 'Español' });
    const caBtn = screen.getByRole('button', { name: 'Català' });
    expect(enBtn).toHaveAttribute('aria-pressed', 'true');
    expect(enBtn).toHaveAttribute('lang', 'en');
    expect(esBtn).toHaveAttribute('aria-pressed', 'false');
    expect(esBtn).toHaveAttribute('lang', 'es');
    expect(caBtn).toHaveAttribute('lang', 'ca');
  });

  it('navigates between localized routes when switching languages', () => {
    renderSelector('/news');
    fireEvent.click(screen.getByRole('button', { name: 'Català' }));
    expect(mockChangeLanguage).toHaveBeenCalledWith('ca');
    expect(screen.getByTestId('location')).toHaveTextContent('/ca/news');

    fireEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(mockChangeLanguage).toHaveBeenCalledWith('en');
    expect(screen.getByTestId('location')).toHaveTextContent('/en/news');

    fireEvent.click(screen.getByRole('button', { name: 'Español' }));
    expect(mockChangeLanguage).toHaveBeenCalledWith('es');
    expect(screen.getByTestId('location')).toHaveTextContent('/news');
  });

  it('preserves query strings and hashes when switching languages', () => {
    renderSelector('/?tema=payments#contact');
    fireEvent.click(screen.getByRole('button', { name: 'Català' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/ca?tema=payments#contact');
  });
});
