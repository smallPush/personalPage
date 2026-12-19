import { fireEvent, render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import HeroDonorFlow from './HeroDonorFlow';

const mockT = (key, options) => {
  if (key.endsWith('.steps') && options?.returnObjects) {
    return [`${key}.0`, `${key}.1`, `${key}.2`];
  }
  return key;
};

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: mockT,
    i18n: { language: 'es' },
  }),
}));

const renderFlow = (props = {}) => render(
  <MemoryRouter>
    <HeroDonorFlow {...props} />
  </MemoryRouter>
);

describe('HeroDonorFlow Component', () => {
  it('renders accessible SVG fallback with all flow labels', () => {
    renderFlow();
    expect(screen.getByRole('region', { name: 'hero.flow.ariaLabel' })).toBeInTheDocument();
    expect(screen.getByText('Bizum')).toBeInTheDocument();
    expect(screen.getByText('Redsys')).toBeInTheDocument();
    expect(screen.getByText('SEPA')).toBeInTheDocument();
    expect(screen.getByText('CiviCRM')).toBeInTheDocument();
    expect(screen.getByText('hero.flow.members')).toBeInTheDocument();
    expect(screen.getByText('hero.flow.modelo182')).toBeInTheDocument();
  });

  it('highlights matching flow group for activeTopic', () => {
    const { container, rerender } = renderFlow({ activeTopic: 'payments' });
    expect(container.querySelector('[data-flow-group="payments"]')).toHaveClass('is-highlighted');
    expect(container.querySelector('[data-flow-group="hub"]')).toHaveClass('is-highlighted');
    expect(container.querySelector('[data-flow-group="memberships"]')).not.toHaveClass('is-highlighted');

    rerender(
      <MemoryRouter>
        <HeroDonorFlow activeTopic="memberships" />
      </MemoryRouter>
    );
    expect(container.querySelector('[data-flow-group="memberships"]')).toHaveClass('is-highlighted');
    expect(container.querySelector('[data-flow-group="payments"]')).not.toHaveClass('is-highlighted');

    rerender(
      <MemoryRouter>
        <HeroDonorFlow activeTopic="modelo182" />
      </MemoryRouter>
    );
    expect(container.querySelector('[data-flow-group="modelo182"]')).toHaveClass('is-highlighted');
  });

  it('triggers live trace and contextual CTA when clicking or pressing keys on nodes', () => {
    const { container } = renderFlow();

    const bizumNode = container.querySelector('[data-flow-node="bizum"]');
    fireEvent.click(bizumNode);
    expect(screen.getByText('hero.flow.traces.bizum.connected.title')).toBeInTheDocument();
    expect(screen.getByText('hero.flow.traces.bizum.connected.steps.0')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /hero\.flow\.cta/ })).toHaveAttribute('href', '/?tema=payments#contact');

    const membersNode = container.querySelector('[data-flow-node="members"]');
    fireEvent.keyDown(membersNode, { key: 'Enter' });
    expect(screen.getByText('hero.flow.traces.members.connected.title')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /hero\.flow\.cta/ })).toHaveAttribute('href', '/?tema=memberships#contact');

    const modeloNode = container.querySelector('[data-flow-node="modelo182"]');
    fireEvent.keyDown(modeloNode, { key: ' ' });
    expect(screen.getByText('hero.flow.traces.modelo182.connected.title')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /hero\.flow\.cta/ })).toHaveAttribute('href', '/?tema=modelo182#contact');
  });

  it('switches between connected and disconnected modes for idle and active traces', () => {
    const { container } = renderFlow();
    const stage = screen.getByRole('region', { name: 'hero.flow.ariaLabel' });
    const connectedBtn = container.querySelector('[data-flow-mode="connected"]');
    const disconnectedBtn = container.querySelector('[data-flow-mode="disconnected"]');

    expect(connectedBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('hero.flow.idle.connected.title')).toBeInTheDocument();
    expect(stage).not.toHaveClass('hero-flow--disconnected');

    fireEvent.click(disconnectedBtn);
    expect(disconnectedBtn).toHaveAttribute('aria-pressed', 'true');
    expect(connectedBtn).toHaveAttribute('aria-pressed', 'false');
    expect(stage).toHaveClass('hero-flow--disconnected');
    expect(screen.getByText('hero.flow.idle.disconnected.title')).toBeInTheDocument();

    fireEvent.click(container.querySelector('[data-flow-node="sepa"]'));
    expect(screen.getByText('hero.flow.traces.sepa.disconnected.title')).toBeInTheDocument();

    fireEvent.click(connectedBtn);
    expect(stage).not.toHaveClass('hero-flow--disconnected');
    expect(screen.getByText('hero.flow.traces.sepa.connected.title')).toBeInTheDocument();
  });

  it('activates warning scenarios and toggles recurring dues cleanly', () => {
    const { container } = renderFlow();
    const stage = screen.getByRole('region', { name: 'hero.flow.ariaLabel' });

    const sepaReturnBtn = container.querySelector('[data-flow-scenario="sepa-return"]');
    const missingNifBtn = container.querySelector('[data-flow-scenario="missing-nif"]');
    const recurringBtn = container.querySelector('[data-flow-scenario="recurring"]');

    fireEvent.click(sepaReturnBtn);
    expect(stage).toHaveClass('hero-flow--warning');
    expect(screen.getByText('hero.flow.traces.sepa-return.connected.title')).toBeInTheDocument();

    fireEvent.click(missingNifBtn);
    expect(stage).toHaveClass('hero-flow--warning');
    expect(screen.getByText('hero.flow.traces.missing-nif.connected.title')).toBeInTheDocument();

    fireEvent.click(recurringBtn);
    expect(recurringBtn).toHaveAttribute('aria-pressed', 'true');
    expect(stage).not.toHaveClass('hero-flow--warning');
    expect(screen.getByText('hero.flow.traces.recurring.connected.title')).toBeInTheDocument();

    fireEvent.click(recurringBtn);
    expect(recurringBtn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(recurringBtn);
    expect(recurringBtn).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(sepaReturnBtn);
    expect(recurringBtn).toHaveAttribute('aria-pressed', 'false');
    expect(stage).toHaveClass('hero-flow--warning');
  });

  it('unmounts cleanly when WebGL is unavailable in jsdom', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { unmount } = renderFlow();
    unmount();
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
