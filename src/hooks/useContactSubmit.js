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
            setStatus('error');
            return false;
        }

        const formData = new FormData(event.currentTarget);
        formData.set('contact_origin', source);
        if (topic) formData.set('contact_topic', topic);

        pending.current = true;
        setIsSubmitting(true);
        setStatus('');

        try {
            const response = await fetch(formAction, {
                method: 'POST',
                headers: { Accept: 'application/json' },
                body: formData,
                redirect: 'error',
                signal: AbortSignal.timeout(15000),
            });

            if (!response.ok) {
                setStatus(response.status === 429 ? 'rateLimit' : 'error');
                return false;
            }

            setStatus('success');
            if (!formData.get('_gotcha')) trackLead({ source, topic });
            return true;
        } catch {
            setStatus('error');
            return false;
        } finally {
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
