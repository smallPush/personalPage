import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import HeroDonorFlow from './HeroDonorFlow';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

describe('HeroDonorFlow Component', () => {
  it('renders accessible SVG fallback with all flow labels', () => {
    render(<HeroDonorFlow />);
    expect(screen.getByRole('img', { name: 'hero.flow.ariaLabel' })).toBeInTheDocument();
    expect(screen.getByText('Bizum')).toBeInTheDocument();
    expect(screen.getByText('Redsys')).toBeInTheDocument();
    expect(screen.getByText('SEPA')).toBeInTheDocument();
    expect(screen.getByText('CiviCRM')).toBeInTheDocument();
    expect(screen.getByText('hero.flow.members')).toBeInTheDocument();
    expect(screen.getByText('hero.flow.modelo182')).toBeInTheDocument();
  });

  it('highlights matching flow group for activeTopic', () => {
    const { container, rerender } = render(<HeroDonorFlow activeTopic="payments" />);
    expect(container.querySelector('[data-flow-group="payments"]')).toHaveClass('is-highlighted');
    expect(container.querySelector('[data-flow-group="hub"]')).toHaveClass('is-highlighted');
    expect(container.querySelector('[data-flow-group="memberships"]')).not.toHaveClass('is-highlighted');

    rerender(<HeroDonorFlow activeTopic="memberships" />);
    expect(container.querySelector('[data-flow-group="memberships"]')).toHaveClass('is-highlighted');
    expect(container.querySelector('[data-flow-group="payments"]')).not.toHaveClass('is-highlighted');

    rerender(<HeroDonorFlow activeTopic="modelo182" />);
    expect(container.querySelector('[data-flow-group="modelo182"]')).toHaveClass('is-highlighted');
  });

  it('unmounts cleanly when WebGL is unavailable in jsdom', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { unmount } = render(<HeroDonorFlow />);
    unmount();
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
