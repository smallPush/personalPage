import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import Services from './Services';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

describe('Services Component', () => {
  it('renders the section heading and all six service descriptions', () => {
    render(<Services />);
    expect(screen.getByRole('heading', { level: 2, name: 'services.title' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(6);

    for (const id of ['civi', 'drupal', 'payment', 'fiscal', 'ads', 'ai']) {
      expect(screen.getByRole('heading', { level: 3, name: `services.${id}.title` })).toBeInTheDocument();
      expect(screen.getByText(`services.${id}.text`)).toBeInTheDocument();
    }
  });

  it('expands and collapses services with native keyboard controls', async () => {
    const user = userEvent.setup();
    render(<Services />);

    const first = screen.getByRole('button', { name: 'services.expand · services.civi.title' });
    await user.tab();
    expect(first).toHaveFocus();
    await user.keyboard(' ');
    expect(first).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('services.civi.details')).toBeVisible();

    await user.tab();
    await user.keyboard('{Enter}');
    expect(first).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('services.civi.details')).not.toBeVisible();
    expect(screen.getByText('services.drupal.details')).toBeVisible();
  });
});
