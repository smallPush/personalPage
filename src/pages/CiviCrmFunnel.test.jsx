import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import CiviCrmFunnel from './CiviCrmFunnel';
import useSeo from '../utils/useSeo';

vi.mock('../utils/useSeo', () => ({
  default: vi.fn()
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key, defaultValue) => defaultValue || key
  })
}));

describe('CiviCrmFunnel Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('VITE_FORMSPREE_ID', 'testForm123');
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  const renderComponent = (url = '/fundaciones-barcelona') =>
    render(
      <MemoryRouter initialEntries={[url]}>
        <CiviCrmFunnel />
      </MemoryRouter>
    );

  it('renders hero and value sections', () => {
    renderComponent();

    expect(screen.getByText('civiFunnelBcn.hero.title')).toBeInTheDocument();
    expect(screen.getByText('civiFunnelBcn.value.socios.title')).toBeInTheDocument();
    expect(screen.getByText('civiFunnelBcn.value.pagos.title')).toBeInTheDocument();
    expect(screen.getByText('civiFunnelBcn.value.fiscal.title')).toBeInTheDocument();
  });

  it('renders contact form fields including name and email', () => {
    renderComponent();

    expect(screen.getByLabelText('civiFunnelBcn.form.foundationName')).toBeInTheDocument();
    expect(screen.getByLabelText('Persona de Contacto')).toBeInTheDocument();
    expect(screen.getByLabelText('Correo Electrónico')).toBeInTheDocument();
    expect(screen.getByLabelText('civiFunnelBcn.form.phone')).toBeInTheDocument();
    expect(screen.getByLabelText('civiFunnelBcn.form.problem')).toBeInTheDocument();
  });

  it('submits form successfully', async () => {
    fetch.mockResolvedValueOnce(Response.json({ next: 'https://formspree.io/thanks' }));
    renderComponent('/fundaciones-barcelona?cid=1234&cs=private-checksum');

    fireEvent.change(screen.getByLabelText('civiFunnelBcn.form.foundationName'), {
      target: { value: 'Fundación Solidaria' }
    });
    fireEvent.change(screen.getByLabelText('Persona de Contacto'), {
      target: { value: 'Laura García' }
    });
    fireEvent.change(screen.getByLabelText('Correo Electrónico'), {
      target: { value: 'laura@fundacion.org' }
    });
    fireEvent.change(screen.getByLabelText('civiFunnelBcn.form.phone'), {
      target: { value: '+34 600 000 000' }
    });
    fireEvent.change(screen.getByLabelText('civiFunnelBcn.form.problem'), {
      target: { value: 'Necesitamos automatizar el Modelo 182 y cuotas SEPA' }
    });

    const submitBtn = screen.getByRole('button', { name: 'civiFunnelBcn.form.submit' });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText('civiFunnelBcn.form.success')).toBeInTheDocument();
    });
    expect(fetch).toHaveBeenCalledTimes(1);
    const [[url, request]] = fetch.mock.calls;
    expect(url).toBe('https://formspree.io/f/testForm123');
    expect(Object.fromEntries(request.body)).toMatchObject({
      foundationName: 'Fundación Solidaria',
      name: 'Laura García',
      contact_origin: '/fundaciones-barcelona',
      contact_topic: 'foundations',
      cid: '1234',
    });
    expect(request.body.has('cs')).toBe(false);
    expect(screen.getByLabelText('civiFunnelBcn.form.foundationName')).toHaveValue('');
  });

  it('submits successfully with only required fields leaving phone and message empty', async () => {
    fetch.mockResolvedValueOnce(Response.json({ next: 'https://formspree.io/thanks' }));
    renderComponent();

    const phone = screen.getByLabelText('civiFunnelBcn.form.phone');
    const problem = screen.getByLabelText('civiFunnelBcn.form.problem');
    expect(phone).not.toBeRequired();
    expect(problem).not.toBeRequired();

    fireEvent.change(screen.getByLabelText('civiFunnelBcn.form.foundationName'), {
      target: { value: 'Fundación Ejemplo' }
    });
    fireEvent.change(screen.getByLabelText('Persona de Contacto'), {
      target: { value: 'Marc Soler' }
    });
    fireEvent.change(screen.getByLabelText('Correo Electrónico'), {
      target: { value: 'marc@fundacion.org' }
    });

    fireEvent.click(screen.getByRole('button', { name: 'civiFunnelBcn.form.submit' }));

    await waitFor(() => {
      expect(screen.getByText('civiFunnelBcn.form.success')).toBeInTheDocument();
    });
  });

  it('renders booking link when VITE_BOOKING_URL is set to a valid https URL', () => {
    vi.stubEnv('VITE_BOOKING_URL', 'https://cal.com/smallpush/30min');
    renderComponent();

    expect(screen.getByRole('link', { name: /contact\.bookingCta/i }))
      .toHaveAttribute('href', 'https://cal.com/smallpush/30min');
  });

  it('calls useSeo with expected parameters', () => {
    renderComponent();

    expect(useSeo).toHaveBeenCalledWith(
      'Integración CiviCRM para Fundaciones en Barcelona - SmallPush',
      'Centraliza la gestión de socios, donativos y modelos fiscales de tu fundación con CiviCRM.',
      expect.objectContaining({
        image: '/logo.png',
        keywords: 'CiviCRM, fundaciones, Barcelona, tercer sector, CRM, modelo 182, donativos'
      })
    );
  });
});
