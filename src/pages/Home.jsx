import React from 'react';
import Hero from '../components/Hero';
import About from '../components/About';
import Services from '../components/Services';
import QuoteCalculator from '../components/QuoteCalculator';
import ContactForm from '../components/ContactForm';

import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { getContactContext } from '../config/contact';
import GlassContainer from '../components/GlassContainer';
import useSeo from '../utils/useSeo';

function Home() {
    const { t } = useTranslation();
    const { search } = useLocation();

    useSeo(
        t('seo.home.title', 'SmallPush - CiviCRM & Drupal Experts'),
        t('seo.home.description', 'Expert CiviCRM and Drupal Solutions for NGOs and Companies.'),
        {
            image: '/logo.png',
            url: globalThis.location ? new URL('/', globalThis.location.origin).href : undefined,
            keywords: t('seo.home.keywords', 'civicrm, drupal, software, development, smallpush, ngo')
        }
    );

    return (
        <div className="container px-4 px-lg-5 home-page">
            <Hero />
            <section id="about" className="py-5">
                <About />
            </section>
            <section id="services" className="py-5">
                <Services />
                <GlassContainer className="mx-auto mt-4 p-4 p-md-5" style={{ maxWidth: '850px' }}>
                    <h2 className="h4 mb-4">{t('project.title')}</h2>
                    <dl className="row mb-2">
                        {['goal', 'implementation', 'result'].map((step) => (
                            <React.Fragment key={step}>
                                <dt className="col-md-3">{t(`project.${step}.label`)}</dt>
                                <dd className="col-md-9 mb-3">{t(`project.${step}.text`)}</dd>
                            </React.Fragment>
                        ))}
                    </dl>
                    <a href="https://github.com/smallPush/civicrm_drupal" className="fw-semibold">{t('project.link')}</a>
                </GlassContainer>
            </section>
            <section id="quote" className="py-5">
                <QuoteCalculator />
            </section>
            <section id="contact" className="py-5">
                <ContactForm {...getContactContext(search)} />
            </section>
        </div>
    );
}

export default Home;
