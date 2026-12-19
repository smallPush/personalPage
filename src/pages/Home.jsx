import React, { useState } from 'react';
import Hero from '../components/Hero';
import About from '../components/About';
import Services from '../components/Services';
import QuoteCalculator from '../components/QuoteCalculator';
import ContactForm from '../components/ContactForm';

import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { getContactContext } from '../config/contact';
import useSeo from '../utils/useSeo';
import { localizePath, normalizeLang } from '../utils/localePath';

const caseIds = ['modelo182', 'payments', 'migration'];

function Home() {
    const { t, i18n } = useTranslation();
    const lang = normalizeLang(i18n?.language);
    const { search } = useLocation();
    const [prefill, setPrefill] = useState(null);

    useSeo(
        t('seo.home.title', 'SmallPush - CiviCRM & Drupal Experts'),
        t('seo.home.description', 'Expert CiviCRM and Drupal Solutions for NGOs and Companies.'),
        {
            image: '/images/consulting-team.webp',
            url: globalThis.location ? new URL(localizePath('/', lang), globalThis.location.origin).href : undefined,
            keywords: t('seo.home.keywords', 'civicrm, drupal, software, development, smallpush, ngo')
        }
    );

    return (
        <div className="page-wrap editorial-page home-page">
            <Hero />
            <section id="about" className="editorial-section">
                <About />
            </section>
            <section id="services" className="editorial-section">
                <Services />
                <div className="cases-block">
                    <h2 className="editorial-heading">{t('cases.title')}</h2>
                    <p className="editorial-lead">{t('cases.subtitle')}</p>
                    <div className="editorial-grid editorial-grid--three cases-grid">
                        {caseIds.map((id) => (
                            <article className="editorial-card case-card" key={id}>
                                <h3>{t(`cases.items.${id}.title`)}</h3>
                                <dl className="case-card__list">
                                    {['situation', 'solution', 'outcome'].map((field) => (
                                        <React.Fragment key={field}>
                                            <dt>{t(`cases.labels.${field}`)}</dt>
                                            <dd>{t(`cases.items.${id}.${field}`)}</dd>
                                        </React.Fragment>
                                    ))}
                                </dl>
                            </article>
                        ))}
                    </div>
                </div>
                <div className="editorial-card editorial-split project-panel">
                    <div>
                        <h2 className="editorial-heading">{t('project.title')}</h2>
                        <a href="https://github.com/smallPush/civicrm_drupal" className="fw-semibold">{t('project.link')}</a>
                    </div>
                    <dl className="project-details">
                        {['goal', 'implementation', 'result'].map((step) => (
                            <React.Fragment key={step}>
                                <dt>{t(`project.${step}.label`)}</dt>
                                <dd>{t(`project.${step}.text`)}</dd>
                            </React.Fragment>
                        ))}
                    </dl>
                </div>
            </section>
            <section id="quote" className="editorial-section">
                <QuoteCalculator onSelectPackage={setPrefill} />
            </section>
            <section id="contact" className="editorial-section">
                <ContactForm {...getContactContext(search)} prefill={prefill} />
            </section>
        </div>
    );
}

export default Home;
