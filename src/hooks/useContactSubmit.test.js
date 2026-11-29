import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import useContactSubmit from './useContactSubmit';
import { COOKIE_CONSENT_KEY } from '../utils/cookieConsent';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key) => key }) }));

function submission() {
  const form = document.createElement('form');
  form.innerHTML = '<input name="name" value="Test User"><input name="email" value="test@example.com">';
  return { currentTarget: form, preventDefault: vi.fn() };
}

describe('useContactSubmit', () => {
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

  it.each(['', '//example.com'])('rejects an unconfigured or malformed form ID (%s)', async (id) => {
    vi.stubEnv('VITE_FORMSPREE_ID', id);
    const { result } = renderHook(() => useContactSubmit());
    const event = submission();
    await act(() => result.current.submitContactForm(event));
    expect(event.preventDefault).toHaveBeenCalled();
    expect(result.current.formAction).toBeUndefined();
    expect(result.current.status).toBe('unavailable');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('prevents concurrent delivery and only tracks with analytics consent', async () => {
    let finish;
    fetch.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({ analytics: false }));
    const { result } = renderHook(() => useContactSubmit());
    let first;
    act(() => { first = result.current.submitContactForm(submission()); });

    expect(result.current.isSubmitting).toBe(true);
    expect(await result.current.submitContactForm(submission())).toBe(false);
    expect(fetch).toHaveBeenCalledTimes(1);

    await act(async () => {
      finish(Response.json({ next: 'https://formspree.io/thanks' }));
      expect(await first).toBe(true);
    });
    expect(result.current.status).toBe('success');
    expect(result.current.isSubmitting).toBe(false);
    expect(window.gtag).not.toHaveBeenCalled();
  });

  it('reports delivery failures without tracking a lead', async () => {
    fetch.mockRejectedValueOnce(new Error('Network error'));
    const { result } = renderHook(() => useContactSubmit());
    await act(() => result.current.submitContactForm(submission()));
    expect(result.current.status).toBe('unconfirmed');
    expect(result.current.isSubmitting).toBe(false);
    expect(window.gtag).not.toHaveBeenCalled();
  });

  it('shows that an inactive form is unavailable even when the provider responds with HTTP 200', async () => {
    fetch.mockResolvedValueOnce(Response.json({ errors: [{ code: 'INACTIVE', message: 'Form disabled' }] }));
    const { result } = renderHook(() => useContactSubmit());
    await act(() => result.current.submitContactForm(submission()));
    expect(result.current.status).toBe('unavailable');
    expect(window.gtag).not.toHaveBeenCalled();
  });

  it('keeps the draft when an autofilled honeypot would cause a silent discard', async () => {
    const event = submission();
    const honeypot = document.createElement('input');
    honeypot.name = '_gotcha';
    honeypot.value = 'Autofilled text';
    event.currentTarget.append(honeypot);
    const { result } = renderHook(() => useContactSubmit());
    await act(() => result.current.submitContactForm(event));
    expect(result.current.status).toBe('unconfirmed');
    expect(fetch).not.toHaveBeenCalled();
  });
});
