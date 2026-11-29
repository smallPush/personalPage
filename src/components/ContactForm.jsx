import { useEffect, useState } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import useContactSubmit from '../hooks/useContactSubmit';

export default function ContactForm({ topic = '', source = '/' }) {
    const { t } = useTranslation();
    const { status, feedback, isSubmitting, formAction, submitContactForm } = useContactSubmit({ topic, source });
    const [message, setMessage] = useState('');

    useEffect(() => {
        const handlePrefill = (event) => {
            if (event.detail?.message) setMessage(event.detail.message);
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
            </div>
            <div className="contact-panel">
                {topic && (
                    <p className="contact-topic mb-4">
                        <strong>{t('contact.topicLabel')}</strong> {t(`contact.topics.${topic}`)}
                    </p>
                )}
                <Form action={formAction} method="post" onSubmit={handleSubmit}>
                    <div hidden>
                        <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" />
                    </div>
                    <input type="hidden" name="contact_origin" value={source} />
                    {topic && <input type="hidden" name="contact_topic" value={topic} />}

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
                                onChange={(event) => setMessage(event.target.value)}
                                maxLength={3000}
                                required
                            />
                        </Form.Group>
                    </div>
                    <div className="d-grid">
                        <Button variant="primary" type="submit" disabled={isSubmitting} className="px-3 py-3 fw-bold">
                            {t(isSubmitting ? 'contact.sending' : 'contact.submit')}
                        </Button>
                    </div>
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
