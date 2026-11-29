import { useEffect, useState } from 'react';
import { Alert, Button, Col, Form, Row } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import GlassContainer from './GlassContainer';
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
        <Row className="justify-content-center">
            <Col md={10} lg={8}>
                <GlassContainer className="p-4 p-md-5">
                    <h2 className="text-fluid-lg text-center mb-3">{t('contact.title')}</h2>
                    <p className="text-center mb-4">{t('contact.auditDesc')}</p>

                    {topic && (
                        <p className="mb-4">
                            <strong>{t('contact.topicLabel')}</strong> {t(`contact.topics.${topic}`)}
                        </p>
                    )}
                    {feedback && (
                        <Alert variant={status === 'success' ? 'success' : 'danger'}>
                            {feedback}
                        </Alert>
                    )}

                    <Form action={formAction} method="post" onSubmit={handleSubmit}>
                        <div hidden>
                            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" />
                        </div>
                        <input type="hidden" name="contact_origin" value={source} />
                        {topic && <input type="hidden" name="contact_topic" value={topic} />}
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-4" controlId="contact-name">
                                    <Form.Label>{t('contact.name')}</Form.Label>
                                    <Form.Control name="name" autoComplete="name" maxLength={120} required className="py-3" />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-4" controlId="contact-email">
                                    <Form.Label>{t('contact.email')}</Form.Label>
                                    <Form.Control type="email" name="email" autoComplete="email" maxLength={254} required className="py-3" />
                                </Form.Group>
                            </Col>
                        </Row>
                        <Form.Group className="mb-4" controlId="contact-message">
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
                        <div className="d-grid">
                            <Button variant="primary" type="submit" disabled={isSubmitting} className="py-3 fs-5 fw-bold">
                                {t(isSubmitting ? 'contact.sending' : 'contact.submit')}
                            </Button>
                        </div>
                    </Form>
                    <p className="small text-center mt-3 mb-0">
                        {t('contact.emailAlternative')} <a href="mailto:info@smallpush.org">info@smallpush.org</a>
                    </p>
                </GlassContainer>
            </Col>
        </Row>
    );
}
