import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getStoredConsent } from '../utils/cookieConsent';

function trackLead({ source, topic }) {
    try {
        if (getStoredConsent()?.analytics) {
            window.gtag?.('event', 'generate_lead', {
                contact_origin: source,
                contact_topic: topic || 'general',
                page_location: new URL(window.location.pathname, window.location.origin).href,
            });
        }
    } catch {
        // Analytics must never interrupt delivery or change the confirmation shown.
    }
}

export default function useContactSubmit({ source = '/', topic = '' } = {}) {
    const { t } = useTranslation();
    const [status, setStatus] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const pending = useRef(false);
    const formId = import.meta.env.VITE_FORMSPREE_ID;
    const formAction = /^[a-zA-Z0-9]+$/.test(formId || '') ? `https://formspree.io/f/${formId}` : undefined;

    async function submitContactForm(event) {
        event.preventDefault();
        if (pending.current) return false;

        if (!formAction) {
            setStatus('unavailable');
            return false;
        }

        const formData = new FormData(event.currentTarget);
        if (formData.get('_gotcha')) {
            setStatus('unconfirmed');
            return false;
        }
        formData.set('contact_origin', source);
        if (topic) formData.set('contact_topic', topic);

        pending.current = true;
        setIsSubmitting(true);
        setStatus('');

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);

        try {
            const response = await fetch(formAction, {
                method: 'POST',
                headers: { Accept: 'application/json' },
                body: formData,
                redirect: 'error',
                signal: controller.signal,
            });

            if (response.status === 429) {
                setStatus('rateLimit');
                return false;
            }

            const result = await response.json().catch(() => null);
            const errors = Array.isArray(result?.errors) ? result.errors : [];
            if (!response.ok || result?.error || errors.length) {
                const unavailable = [403, 404].includes(response.status) || errors.some((error) =>
                    ['INACTIVE', 'FORM_NOT_FOUND', 'PROJECT_NOT_FOUND'].includes(error?.code),
                );
                setStatus(unavailable ? 'unavailable' : 'error');
                return false;
            }

            if (typeof result?.next !== 'string' && result?.ok !== true) {
                setStatus('unconfirmed');
                return false;
            }

            setStatus('success');
            trackLead({ source, topic });
            return true;
        } catch {
            setStatus('unconfirmed');
            return false;
        } finally {
            clearTimeout(timeout);
            pending.current = false;
            setIsSubmitting(false);
        }
    }

    return {
        status,
        feedback: status ? t(`contact.${status}`) : '',
        isSubmitting,
        formAction,
        submitContactForm,
    };
}
