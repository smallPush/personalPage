import { notices } from '../data/notices';
import { localizePath } from '../utils/localePath';

export const CONTACT_TOPICS = ['memberships', 'payments', 'modelo182', 'events', 'donors', 'foundations'];

export const GUIDE_TOPICS = new Map([
    ['civicrm-bizum-redsys-donaciones', 'payments'],
    ['civicrm-modelo-182-guia-fiscal', 'modelo182'],
]);

const contactSources = new Set([
    '/', '/fundaciones-barcelona', '/event-funnel', '/donor-funnel',
    ...notices.map(({ id }) => `/news/${id}`),
]);

export function contactHref({ topic, source, lang = 'es' }) {
    const params = new URLSearchParams();
    if (topic) params.set('tema', topic);
    if (source && source !== '/') params.set('origen', source);
    const href = params.size ? `/?${params}#contact` : '/#contact';
    return localizePath(href, lang);
}

export function getBookingUrl() {
    const raw = import.meta.env.VITE_BOOKING_URL?.trim();
    if (!raw) return undefined;
    try {
        const parsed = new URL(raw);
        return parsed.protocol === 'https:' && parsed.hostname ? parsed.href : undefined;
    } catch {
        return undefined;
    }
}

export function getContactContext(search) {
    const params = new URLSearchParams(search);
    const topic = params.get('tema');
    const source = params.get('origen');

    return {
        topic: CONTACT_TOPICS.includes(topic) ? topic : '',
        source: contactSources.has(source) ? source : '/',
    };
}
