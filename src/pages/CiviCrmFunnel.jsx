import React from 'react';
import { Container, Row, Col, Card, Button, Badge, Form, Alert } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import GlassContainer from '../components/GlassContainer';
import useContactSubmit from '../hooks/useContactSubmit';
import useSeo from '../utils/useSeo';

const ValueCard = ({ icon, title, text }) => (
  <Card className="h-100 border-0 shadow-sm rounded-4">
    <Card.Body className="p-4">
      <div className="mb-3 text-primary">
        <i className={`fa-solid ${icon} fa-2x`}></i>
      </div>
      <h3 className="h5 fw-bold mb-3">{title}</h3>
      <p className="mb-0 text-muted">{text}</p>
    </Card.Body>
  </Card>
);

const CiviCrmFunnel = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const cid = searchParams.get('cid');
  const source = '/fundaciones-barcelona';
  const topic = 'foundations';
  const { status, feedback, isSubmitting, formAction, submitContactForm } = useContactSubmit({ source, topic });

  useSeo(
    t('civiFunnelBcn.seo.title', 'Integración CiviCRM para Fundaciones en Barcelona - SmallPush'),
    t('civiFunnelBcn.seo.description', 'Centraliza la gestión de socios, donativos y modelos fiscales de tu fundación con CiviCRM.'),
    {
      image: '/logo.png',
      url: globalThis.location ? new URL(source, globalThis.location.origin).href : undefined,
      keywords: 'CiviCRM, fundaciones, Barcelona, tercer sector, CRM, modelo 182, donativos'
    }
  );

  async function handleSubmit(event) {
    const form = event.currentTarget;
    if (await submitContactForm(event)) form.reset();
  }

  return (
    <div className="civicrm-funnel-page py-5">
      <Container className="mt-5">
        <section className="py-5">
          <Row className="align-items-center g-5">
            <Col lg={7}>
              <Badge bg="primary" className="rounded-pill px-3 py-2 mb-4">
                {t('civiFunnelBcn.hero.badge')}
              </Badge>
              <h1 className="display-3 fw-bold tracking-tight mb-4">
                {t('civiFunnelBcn.hero.title')}
              </h1>
              <p className="hero-subtitle lead mb-4 text-muted">
                {t('civiFunnelBcn.hero.subtitle')}
              </p>
              <div className="d-flex flex-column flex-sm-row gap-3">
                <Button
                  href="#contact-form"
                  variant="primary"
                  size="lg"
                  className="rounded-pill px-4 fw-bold"
                >
                  {t('civiFunnelBcn.hero.primaryCta')}
                </Button>
              </div>
            </Col>
            <Col lg={5}>
              <GlassContainer className="p-4 p-lg-5">
                <Row className="g-4">
                  <Col xs={12}>
                    <ValueCard
                      icon="fa-users"
                      title={t('civiFunnelBcn.value.socios.title')}
                      text={t('civiFunnelBcn.value.socios.text')}
                    />
                  </Col>
                  <Col xs={12}>
                    <ValueCard
                      icon="fa-euro-sign"
                      title={t('civiFunnelBcn.value.pagos.title')}
                      text={t('civiFunnelBcn.value.pagos.text')}
                    />
                  </Col>
                  <Col xs={12}>
                    <ValueCard
                      icon="fa-file-invoice"
                      title={t('civiFunnelBcn.value.fiscal.title')}
                      text={t('civiFunnelBcn.value.fiscal.text')}
                    />
                  </Col>
                </Row>
              </GlassContainer>
            </Col>
          </Row>
        </section>

        <section id="contact-form" className="py-5 text-center mt-5">
          <Row className="justify-content-center">
            <Col lg={8}>
              <GlassContainer className="p-4 p-lg-5 bg-primary bg-opacity-10 border-primary border-opacity-25 shadow-primary-lg">
                <h2 className="display-5 fw-bold mb-3">{t('civiFunnelBcn.form.title')}</h2>
                <p className="lead text-muted mb-5">{t('civiFunnelBcn.form.subtitle')}</p>
                
                {feedback && (
                  <Alert variant={status === 'success' ? 'success' : 'danger'} className="mb-4">
                    {status === 'rateLimit' ? feedback : t(`civiFunnelBcn.form.${status}`)}
                  </Alert>
                )}

                <Form action={formAction} method="post" onSubmit={handleSubmit} className="text-start">
                  <div hidden>
                    <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" />
                  </div>
                  <input type="hidden" name="contact_origin" value={source} />
                  <input type="hidden" name="contact_topic" value={topic} />
                  {/^\d{1,12}$/.test(cid || '') && <input type="hidden" name="cid" value={cid} />}

                  <Row className="g-4 mb-4">
                    <Col md={6}>
                      <Form.Group controlId="foundationName">
                        <Form.Label className="fw-bold">{t('civiFunnelBcn.form.foundationName')}</Form.Label>
                        <Form.Control
                          type="text"
                          name="foundationName"
                          autoComplete="organization"
                          maxLength={160}
                          required
                          className="shadow-sm p-3"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group controlId="contactName">
                        <Form.Label className="fw-bold">{t('civiFunnelBcn.form.contactName', 'Persona de Contacto')}</Form.Label>
                        <Form.Control
                          type="text"
                          name="name"
                          autoComplete="name"
                          maxLength={120}
                          required
                          className="shadow-sm p-3"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group controlId="email">
                        <Form.Label className="fw-bold">{t('civiFunnelBcn.form.email', 'Correo Electrónico')}</Form.Label>
                        <Form.Control
                          type="email"
                          name="email"
                          autoComplete="email"
                          maxLength={254}
                          required
                          className="shadow-sm p-3"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group controlId="phone">
                        <Form.Label className="fw-bold">{t('civiFunnelBcn.form.phone')}</Form.Label>
                        <Form.Control
                          type="tel"
                          name="phone"
                          autoComplete="tel"
                          maxLength={40}
                          required
                          className="shadow-sm p-3"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={12}>
                      <Form.Group controlId="problem">
                        <Form.Label className="fw-bold">{t('civiFunnelBcn.form.problem')}</Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={4}
                          name="message"
                          maxLength={3000}
                          required
                          className="shadow-sm p-3"
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                  <div className="text-center">
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      disabled={isSubmitting}
                      className="rounded-pill px-5 py-3 fw-bold transition-all hover-scale shadow-lg w-100 w-md-auto"
                    >
                      {t(isSubmitting ? 'contact.sending' : 'civiFunnelBcn.form.submit')}
                    </Button>
                  </div>
                </Form>
                <p className="small mt-3 mb-0">
                  {t('contact.emailAlternative')} <a href="mailto:info@smallpush.org">info@smallpush.org</a>
                </p>
              </GlassContainer>
            </Col>
          </Row>
        </section>
      </Container>
    </div>
  );
};

export default CiviCrmFunnel;
