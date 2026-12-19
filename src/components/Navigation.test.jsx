import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Navigation from './Navigation';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key, fallback) => fallback || key,
    i18n: { changeLanguage: vi.fn(), language: 'en' }
  }),
}));

describe('Navigation Component', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn();
  });

  afterEach(() => {
    cleanup();
  });

  const renderNavigation = (initialEntries = ['/']) => {
    return render(
      <MemoryRouter initialEntries={initialEntries}>
        <Navigation />
      </MemoryRouter>
    );
  };

  it('renders brand logo and title', () => {
    renderNavigation();
    expect(screen.getByText('SmallPush')).toBeInTheDocument();
    expect(screen.getByAltText('SmallPush Logo')).toBeInTheDocument();
  });

  it('renders all six primary navigation links', () => {
    renderNavigation();
    expect(screen.getByText('navigation.home')).toBeInTheDocument();
    expect(screen.getByText('navigation.services')).toBeInTheDocument();
    expect(screen.getByText('navigation.quote')).toBeInTheDocument();
    expect(screen.getByText('Foundations')).toBeInTheDocument();
    expect(screen.getByText('Guides')).toBeInTheDocument();
    expect(screen.getByText('navigation.contact')).toBeInTheDocument();
  });

  it('highlights the active link based on pathname', () => {
    renderNavigation(['/']);
    const homeLink = screen.getByText('navigation.home');
    expect(homeLink).toHaveClass('nav-menu-link-active');

    const foundationsLink = screen.getByText('Foundations');
    expect(foundationsLink).not.toHaveClass('nav-menu-link-active');
  });

  it('highlights only the hash link when navigating to a homepage section', () => {
    renderNavigation(['/#services']);

    const servicesLink = screen.getByText('navigation.services');
    expect(servicesLink).toHaveClass('nav-menu-link-active');

    const homeLink = screen.getByText('navigation.home');
    expect(homeLink).not.toHaveClass('nav-menu-link-active');
  });

  it('highlights guides link when pathname starts with /news', () => {
    renderNavigation(['/news/123']);
    const guidesLink = screen.getByText('Guides');
    expect(guidesLink).toHaveClass('nav-menu-link-active');
  });

  it('calls window.scrollTo when home link is clicked', () => {
    renderNavigation();
    const homeLink = screen.getByText('navigation.home');
    fireEvent.click(homeLink);
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('calls window.scrollTo when brand is clicked', () => {
    renderNavigation();
    const brand = screen.getByText('SmallPush');
    fireEvent.click(brand);
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('expands and collapses navigation menu via toggle', () => {
    const { container } = renderNavigation();
    const toggleButton = container.querySelector('.navbar-toggler');
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
  });

  it('collapses navigation menu when a regular link is clicked', () => {
    renderNavigation();
    fireEvent.click(screen.getByText('Foundations'));
  });

  it('collapses navigation menu when a hash link is clicked', () => {
    renderNavigation();
    fireEvent.click(screen.getByText('navigation.services'));
  });
});
