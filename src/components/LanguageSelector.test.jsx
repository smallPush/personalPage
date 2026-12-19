import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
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

describe('LanguageSelector', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders correctly with accessible names and lang attributes', () => {
    render(<LanguageSelector />);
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

  it('calls changeLanguage with correct argument when EN button is clicked', () => {
    render(<LanguageSelector />);
    fireEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(mockChangeLanguage).toHaveBeenCalledWith('en');
    expect(mockChangeLanguage).toHaveBeenCalledTimes(1);
  });

  it('calls changeLanguage with correct argument when ES button is clicked', () => {
    render(<LanguageSelector />);
    fireEvent.click(screen.getByRole('button', { name: 'Español' }));
    expect(mockChangeLanguage).toHaveBeenCalledWith('es');
    expect(mockChangeLanguage).toHaveBeenCalledTimes(1);
  });

  it('calls changeLanguage with correct argument when CA button is clicked', () => {
    render(<LanguageSelector />);
    fireEvent.click(screen.getByRole('button', { name: 'Català' }));
    expect(mockChangeLanguage).toHaveBeenCalledWith('ca');
    expect(mockChangeLanguage).toHaveBeenCalledTimes(1);
  });
});
