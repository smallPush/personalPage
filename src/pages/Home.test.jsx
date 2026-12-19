import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import Home from './Home';
import useSeo from '../utils/useSeo';

vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key, defaultValue) => defaultValue || key
    })
}));

vi.mock('../utils/useSeo', () => ({
    default: vi.fn()
}));

vi.mock('../components/Hero', () => ({
    default: () => <div data-testid="mock-hero" />
}));

vi.mock('../components/About', () => ({
    default: () => <div data-testid="mock-about" />
}));

vi.mock('../components/Services', () => ({
    default: () => <div data-testid="mock-services" />
}));

vi.mock('../components/QuoteCalculator', () => ({
    default: () => <div data-testid="mock-quote" />
}));

vi.mock('../components/ContactForm', () => ({
    default: ({ source, topic }) => <div data-testid="mock-contact" data-source={source} data-topic={topic} />
}));

describe('Home Component', () => {
    const renderHome = (url = '/') => render(
        <MemoryRouter initialEntries={[url]}>
            <Home />
        </MemoryRouter>
    );

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders all sections and components', () => {
        renderHome();

        expect(screen.getByTestId('mock-hero')).toBeInTheDocument();
        expect(screen.getByTestId('mock-about')).toBeInTheDocument();
        expect(screen.getByTestId('mock-services')).toBeInTheDocument();
        expect(screen.getByTestId('mock-quote')).toBeInTheDocument();
        expect(screen.getByTestId('mock-contact')).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 3, name: 'cases.items.modelo182.title' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 3, name: 'cases.items.payments.title' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 3, name: 'cases.items.migration.title' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'project.link' })).toHaveAttribute('href', 'https://github.com/smallPush/civicrm_drupal');
    });

    it('calls useSeo with correct parameters', () => {
        renderHome();

        expect(useSeo).toHaveBeenCalledWith(
            'SmallPush - CiviCRM & Drupal Experts',
            'Expert CiviCRM and Drupal Solutions for NGOs and Companies.',
            expect.objectContaining({
                image: '/images/consulting-team.webp',
                url: window.location.href,
                keywords: 'civicrm, drupal, software, development, smallpush, ngo'
            })
        );
    });

    it('keeps the guide topic and source in the contact form', () => {
        renderHome('/?tema=payments&origen=%2Fnews%2Fcivicrm-bizum-redsys-donaciones#contact');
        const contact = screen.getByTestId('mock-contact');
        expect(contact).toHaveAttribute('data-topic', 'payments');
        expect(contact).toHaveAttribute('data-source', '/news/civicrm-bizum-redsys-donaciones');
    });

    it('drops unrecognized contact attribution from the URL', () => {
        renderHome('/?tema=user%40example.com&origen=https%3A%2F%2Fexample.com#contact');
        const contact = screen.getByTestId('mock-contact');
        expect(contact).toHaveAttribute('data-topic', '');
        expect(contact).toHaveAttribute('data-source', '/');
    });
});
