import { render, screen, fireEvent, act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ContactForm from './ContactForm';
import { COOKIE_CONSENT_KEY } from '../utils/cookieConsent';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

function fillForm() {
  const name = screen.getByLabelText('contact.name');
  const email = screen.getByLabelText('contact.email');
  const message = screen.getByLabelText('contact.message');
  fireEvent.change(name, { target: { value: 'Test User' } });
  fireEvent.change(email, { target: { value: 'test@example.com' } });
  fireEvent.change(message, { target: { value: 'Help with quarterly reporting' } });
  return { name, email, message };
}

describe('ContactForm', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_FORMSPREE_ID', 'testForm123');
    vi.stubGlobal('fetch', vi.fn());
    vi.stubGlobal('gtag', vi.fn());
  });

  afterEach(() => {
    localStorage.removeItem(COOKIE_CONSENT_KEY);
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('sends the guide topic and source with the first submit and resets on success', async () => {
    fetch.mockResolvedValueOnce(Response.json({ next: 'https://formspree.io/thanks' }));
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({ analytics: true }));
    const source = '/news/civicrm-modelo-182-guia-fiscal';
    render(<ContactForm topic="modelo182" source={source} />);
    const { name, email, message } = fillForm();

    expect(screen.getByText('contact.topics.modelo182')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'contact.submit' }));

    expect(await screen.findByText('contact.success')).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(1);
    const [[url, request]] = fetch.mock.calls;
    expect(url).toBe('https://formspree.io/f/testForm123');
    expect(request).toMatchObject({ method: 'POST', headers: { Accept: 'application/json' } });
    expect(Object.fromEntries(request.body)).toEqual({
      _gotcha: '',
      contact_origin: source,
      contact_topic: 'modelo182',
      name: 'Test User',
      email: 'test@example.com',
      message: 'Help with quarterly reporting',
    });
    expect(window.gtag).toHaveBeenCalledExactlyOnceWith('event', 'generate_lead', {
      contact_origin: source,
      contact_topic: 'modelo182',
      page_location: new URL(window.location.pathname, window.location.origin).href,
    });
    expect(name).toHaveValue('');
    expect(email).toHaveValue('');
    expect(message).toHaveValue('');
  });

  it('preserves the message and offers a retry when the provider rate-limits the form', async () => {
    fetch.mockResolvedValueOnce({ ok: false, status: 429 });
    render(<ContactForm />);
    const { message } = fillForm();

    fireEvent.click(screen.getByRole('button', { name: 'contact.submit' }));
    expect(await screen.findByText('contact.rateLimit')).toBeInTheDocument();
    expect(message).toHaveValue('Help with quarterly reporting');
    expect(screen.getByRole('button', { name: 'contact.submit' })).toBeEnabled();
    expect(window.gtag).not.toHaveBeenCalled();
  });

  it('retains the prefill message and updates contact_topic from prefill-contact', () => {
    render(<ContactForm />);
    act(() => {
      window.dispatchEvent(new CustomEvent('prefill-contact', {
        detail: { message: 'Interested in Bizum package', topic: 'payments' },
      }));
    });
    expect(screen.getByLabelText('contact.message')).toHaveValue('Interested in Bizum package');
    expect(screen.getByText('contact.topics.payments')).toBeInTheDocument();
  });

  it('shows trust cues and privacy note', () => {
    render(<ContactForm />);
    expect(screen.getByText('contact.trust.response')).toBeInTheDocument();
    expect(screen.getByText('contact.trust.noPressure')).toBeInTheDocument();
    expect(screen.getByText('contact.trust.privacy')).toBeInTheDocument();
    expect(screen.getByText('contact.privacyNote')).toBeInTheDocument();
  });

  it('renders booking link only when VITE_BOOKING_URL is a valid https URL', () => {
    const { rerender } = render(<ContactForm />);
    expect(screen.queryByRole('link', { name: /contact\.bookingCta/i })).not.toBeInTheDocument();

    vi.stubEnv('VITE_BOOKING_URL', 'javascript:alert(1)');
    rerender(<ContactForm />);
    expect(screen.queryByRole('link', { name: /contact\.bookingCta/i })).not.toBeInTheDocument();

    vi.stubEnv('VITE_BOOKING_URL', 'http://cal.com/smallpush/30min');
    rerender(<ContactForm />);
    expect(screen.queryByRole('link', { name: /contact\.bookingCta/i })).not.toBeInTheDocument();

    vi.stubEnv('VITE_BOOKING_URL', 'https://cal.com/smallpush/30min');
    rerender(<ContactForm />);
    expect(screen.getByRole('link', { name: /contact\.bookingCta/i }))
      .toHaveAttribute('href', 'https://cal.com/smallpush/30min');
  });

  it('keeps the draft and the email link when a server response cannot confirm the submission', async () => {
    fetch.mockResolvedValueOnce(new Response('<html>Service maintenance</html>', { status: 200 }));
    render(<ContactForm />);
    const { message } = fillForm();

    fireEvent.click(screen.getByRole('button', { name: 'contact.submit' }));
    expect(await screen.findByText('contact.unconfirmed')).toBeInTheDocument();
    expect(message).toHaveValue('Help with quarterly reporting');
    expect(screen.getByRole('link', { name: 'info@smallpush.org' })).toHaveAttribute('href', 'mailto:info@smallpush.org');
    expect(window.gtag).not.toHaveBeenCalled();
  });
});
