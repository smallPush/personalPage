import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import About from './About';

// Mock react-i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

describe('About Component', () => {
  it('renders the about title', () => {
    render(<About />);
    const titleElement = screen.getByRole('heading', { level: 2, name: 'about.title' });
    expect(titleElement).toBeInTheDocument();
  });

  it('renders the about text', () => {
    render(<About />);
    const textElement = screen.getByText('about.text');
    expect(textElement).toBeInTheDocument();
  });

  it('shows the four pillars under the introduction', () => {
    render(<About />);
    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'about.pillars.experience.title',
      'about.pillars.fiscal.title',
      'about.pillars.openSource.title',
      'about.pillars.automation.title',
    ]);
  });

  it('renders the consultant profile block with email and GitHub links', () => {
    render(<About />);
    expect(screen.getByText('about.profile.name')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'info@smallpush.org' })).toHaveAttribute('href', 'mailto:info@smallpush.org');
    expect(screen.getByRole('link', { name: 'about.profile.github' })).toHaveAttribute('href', 'https://github.com/smallPush');
  });
});
