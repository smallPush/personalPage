import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CONTACT_TOPICS, getBookingUrl } from '../config/contact';
import useContactSubmit from '../hooks/useContactSubmit';

const trustItems = ['response', 'noPressure', 'privacy'];

export default function ContactForm({ topic = '', source = '/', prefill = null }) {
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
        if (!prefill) return;
        if (prefill.message) setMessage(prefill.message);
        if (CONTACT_TOPICS.includes(prefill.topic)) {
            setSelectedTopic(prefill.topic);
        }
    }, [prefill]);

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
                <form action={formAction} method="post" onSubmit={handleSubmit}>
                    <div hidden>
                        <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" />
                    </div>
                    <input type="hidden" name="contact_origin" value={source} />
                    {selectedTopic && <input type="hidden" name="contact_topic" value={selectedTopic} />}

                    <div className="contact-fields">
                        <div className="form-field">
                            <label htmlFor="contact-name" className="form-label">{t('contact.name')}</label>
                            <input id="contact-name" type="text" name="name" className="form-control" autoComplete="name" maxLength={120} required />
                        </div>
                        <div className="form-field">
                            <label htmlFor="contact-email" className="form-label">{t('contact.email')}</label>
                            <input id="contact-email" type="email" name="email" className="form-control" autoComplete="email" maxLength={254} required />
                        </div>
                        <div className="form-field contact-fields__wide">
                            <label htmlFor="contact-message" className="form-label">{t('contact.message')}</label>
                            <textarea
                                id="contact-message"
                                name="message"
                                className="form-control"
                                rows={4}
                                value={message}
                                placeholder={t('contact.messagePlaceholder')}
                                onChange={(event) => setMessage(event.target.value)}
                                maxLength={3000}
                                required
                            />
                        </div>
                    </div>
                    <div className="d-grid">
                        <button type="submit" disabled={isSubmitting} className="editorial-button editorial-button--primary">
                            {t(isSubmitting ? 'contact.sending' : 'contact.submit')}
                        </button>
                    </div>
                    <p className="contact-privacy">{t('contact.privacyNote')}</p>
                </form>
                {feedback && (
                    <div
                        role="alert"
                        className={`alert ${status === 'success' ? 'alert-success' : 'alert-danger'} mt-3 mb-0`}
                    >
                        {feedback}
                    </div>
                )}
                <p className="contact-alternative">
                    {t('contact.emailAlternative')} <a href="mailto:info@smallpush.org">info@smallpush.org</a>
                </p>
            </div>
        </div>
    );
}
