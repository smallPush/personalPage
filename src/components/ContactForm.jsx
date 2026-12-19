import { useEffect, useState } from 'react';
import { Alert, Form } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { CONTACT_TOPICS, getBookingUrl } from '../config/contact';
import useContactSubmit from '../hooks/useContactSubmit';

const trustItems = ['response', 'noPressure', 'privacy'];

export default function ContactForm({ topic = '', source = '/' }) {
    const { t } = useTranslation();
    const [selectedTopic, setSelectedTopic] = useState(topic);
    const { status, feedback, isSubmitting, formAction, submitContactForm } = useContactSubmit({
        topic: selectedTopic,
        source,
    });
    const [message, setMessage] = useState('');
    const bookingUrl = getBookingUrl();

    useEffect(() => {
        setSelectedTopic(topic);
    }, [topic]);

    useEffect(() => {
        const handlePrefill = (event) => {
            if (event.detail?.message) setMessage(event.detail.message);
            if (CONTACT_TOPICS.includes(event.detail?.topic)) {
                setSelectedTopic(event.detail.topic);
            }
        };
        window.addEventListener('prefill-contact', handlePrefill);
        return () => window.removeEventListener('prefill-contact', handlePrefill);
    }, []);

    async function handleSubmit(event) {
        const form = event.currentTarget;
        if (await submitContactForm(event)) {
            form.reset();
            setMessage('');
        }
    }

    return (
        <div className="editorial-split">
            <div>
                <h2 className="editorial-heading">{t('contact.title')}</h2>
                <p className="editorial-lead">{t('contact.auditDesc')}</p>
                <ul className="contact-trust" role="list">
                    {trustItems.map((item) => (
                        <li key={item}>
                            <span aria-hidden="true">✓</span>
                            <span>{t(`contact.trust.${item}`)}</span>
                        </li>
                    ))}
                </ul>
                {bookingUrl && (
                    <a
                        href={bookingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="editorial-button editorial-button--outline contact-booking"
                    >
                        {t('contact.bookingCta')} <span aria-hidden="true">↗</span>
                    </a>
                )}
            </div>
            <div className="contact-panel">
                {selectedTopic && (
                    <p className="contact-topic mb-4">
                        <strong>{t('contact.topicLabel')}</strong> {t(`contact.topics.${selectedTopic}`)}
                    </p>
                )}
                <Form action={formAction} method="post" onSubmit={handleSubmit}>
                    <div hidden>
                        <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" />
                    </div>
                    <input type="hidden" name="contact_origin" value={source} />
                    {selectedTopic && <input type="hidden" name="contact_topic" value={selectedTopic} />}

                    <div className="contact-fields">
                        <Form.Group controlId="contact-name">
                            <Form.Label>{t('contact.name')}</Form.Label>
                            <Form.Control name="name" autoComplete="name" maxLength={120} required />
                        </Form.Group>
                        <Form.Group controlId="contact-email">
                            <Form.Label>{t('contact.email')}</Form.Label>
                            <Form.Control type="email" name="email" autoComplete="email" maxLength={254} required />
                        </Form.Group>
                        <Form.Group controlId="contact-message" className="contact-fields__wide">
                            <Form.Label>{t('contact.message')}</Form.Label>
                            <Form.Control
                                as="textarea"
                                name="message"
                                rows={4}
                                value={message}
                                placeholder={t('contact.messagePlaceholder')}
                                onChange={(event) => setMessage(event.target.value)}
                                maxLength={3000}
                                required
                            />
                        </Form.Group>
                    </div>
                    <div className="d-grid">
                        <button type="submit" disabled={isSubmitting} className="editorial-button editorial-button--primary">
                            {t(isSubmitting ? 'contact.sending' : 'contact.submit')}
                        </button>
                    </div>
                    <p className="contact-privacy">{t('contact.privacyNote')}</p>
                </Form>
                {feedback && (
                    <Alert className="mt-3 mb-0" variant={status === 'success' ? 'success' : 'danger'}>
                        {feedback}
                    </Alert>
                )}
                <p className="contact-alternative">
                    {t('contact.emailAlternative')} <a href="mailto:info@smallpush.org">info@smallpush.org</a>
                </p>
            </div>
        </div>
    );
}
