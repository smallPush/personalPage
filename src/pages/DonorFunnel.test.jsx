import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import DonorFunnel from './DonorFunnel';
import useSeo from '../utils/useSeo';

vi.mock('../utils/useSeo', () => ({ default: vi.fn() }));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

describe('DonorFunnel Page', () => {
  beforeEach(() => vi.clearAllMocks());

  const renderComponent = () => render(
    <MemoryRouter initialEntries={['/donor-funnel']}>
      <DonorFunnel />
    </MemoryRouter>,
  );

  it('shows an introductory example and the four stages in order', () => {
    renderComponent();

    expect(screen.getByRole('heading', { level: 1, name: 'donorFunnel.hero.title donorFunnel.hero.accent' })).toBeInTheDocument();
    expect(screen.getByText('donorFunnel.hero.subtitle')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'donorFunnel.hero.imageAlt' })).toBeInTheDocument();
    expect(screen.getByText('donorFunnel.hero.exampleQuestion')).toBeInTheDocument();

    const journey = screen.getByRole('region', { name: 'donorFunnel.journey.title' });
    const phases = within(journey).getAllByRole('listitem').map((phase) =>
      within(phase).getByRole('heading').textContent,
    );
    expect(phases).toEqual([1, 2, 3, 4].map((number) => `donorFunnel.journey.phase${number}.title`));
    expect(screen.getByRole('heading', { name: 'donorFunnel.ecosystem.title' })).toBeInTheDocument();
  });

  it('links to the journey and preserves the contact topic from both consultation links', () => {
    renderComponent();

    expect(screen.getByRole('link', { name: 'donorFunnel.hero.secondaryCta' })).toHaveAttribute('href', '#donor-journey');
    for (const name of ['donorFunnel.hero.primaryCta', 'donorFunnel.cta.button']) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', '/?tema=donors&origen=%2Fdonor-funnel#contact');
    }
  });

  it('uses the localized metadata and the new photograph when the page is shared', () => {
    renderComponent();

    expect(useSeo).toHaveBeenCalledWith(
      'donorFunnel.seo.title',
      'donorFunnel.seo.description',
      {
        image: '/images/donor-team.webp',
        url: new URL('/donor-funnel', window.location.origin).href,
        keywords: 'donorFunnel.seo.keywords',
      },
    );
  });
});
