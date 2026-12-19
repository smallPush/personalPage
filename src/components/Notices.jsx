import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Form } from 'react-bootstrap';
import ReactMarkdown from 'react-markdown';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { HashLink } from 'react-router-hash-link';
import { notices } from '../data/notices';
import { contactHref, GUIDE_TOPICS } from '../config/contact';
import useSeo from '../utils/useSeo';
import remarkGfm from 'remark-gfm';
import MermaidChart from './MermaidChart';


// Pre-load all markdown files at build time
const noticeFiles = import.meta.glob('/public/notices/*.md', { query: '?raw', import: 'default' });

// --- Module-level Constants for Performance ---

// Pre-sort notices descending by date
const sortedNotices = [...notices].sort((a, b) => new Date(b.date) - new Date(a.date));

// Pre-compute map of notice IDs to arrays (for unified return type)
const noticesById = new Map();
sortedNotices.forEach(n => noticesById.set(n.id, [n]));

// Pre-compute map of tags to notice arrays
const noticesByTag = new Map();
sortedNotices.forEach(n => {
    if (n.tags) {
        n.tags.forEach(tag => {
            if (!noticesByTag.has(tag)) {
                noticesByTag.set(tag, []);
            }
            noticesByTag.get(tag).push(n);
        });
    }
});

// Pre-compute unique tags
const moduleUniqueTags = Array.from(new Set(notices.flatMap(notice => notice.tags || []))).sort();

// Pre-compute notice loaders map to avoid string concatenation and object lookups during render
const noticeLoadersMap = new Map();
sortedNotices.forEach(notice => {
    noticeLoadersMap.set(notice.id, {
        es: noticeFiles[`/public/notices/es_${notice.filename}`],
        ca: noticeFiles[`/public/notices/ca_${notice.filename}`],
        en: noticeFiles[`/public/notices/${notice.filename}`]
    });
});

function formatNoticeTitle(title = '') {
    return title.replace(/\s*[-|]\s*SmallPush\s*$/i, '').trim();
}

// ----------------------------------------------

const NoticeContent = ({ content }) => {
    return (
        <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
                h1: ({ children }) => <h1>{children}</h1>,
                a: ({ ...props }) => {
                    const href = props.href || '';
                    const isInternal = href.startsWith('/') || href.startsWith('#');
                    const isHash = href.includes('#');

                    if (isInternal) {
                        if (isHash) {
                            return <HashLink to={href} {...props} />;
                        }
                        return <Link to={href} {...props} />;
                    }
                    return <a target="_blank" rel="noopener noreferrer" {...props} />;
                },
                pre: ({ children, ...props }) => {
                    const child = React.Children.toArray(children)[0];
                    if (React.isValidElement(child) && child.props?.className?.includes('language-mermaid')) {
                        return <>{children}</>;
                    }
                    return <pre {...props}>{children}</pre>;
                },
                code: ({ inline, className, children, ...props }) => {
                    const match = /language-(\w+)/.exec(className || '');
                    if (!inline && match && match[1] === 'mermaid') {
                        const code = String(children).replace(/\n$/, '');
                        return <MermaidChart chart={code} />;
                    }
                    return <code className={className} {...props}>{children}</code>;
                }
            }}
        >
            {content}
        </ReactMarkdown>
    );
};

const NoticeFilter = ({ selectedTag, setSelectedTag, t }) => {
    const [tagSearch, setTagSearch] = useState('');

    const filteredTags = useMemo(() => {
        if (!tagSearch.trim()) return moduleUniqueTags;
        return moduleUniqueTags.filter(tag => tag.toLowerCase().includes(tagSearch.toLowerCase()));
    }, [tagSearch]);

    return (
        <div className="editorial-card notice-filter">
            <div className="notice-search">
                <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
                <Form.Control
                    type="text"
                    aria-label={t('notices.searchTagsPlaceholder', 'Search tags...')}
                    placeholder={t('notices.searchTagsPlaceholder', 'Search tags...')}
                    value={tagSearch}
                    onChange={(event) => setTagSearch(event.target.value)}
                />
                {tagSearch && (
                    <button
                        type="button"
                        className="notice-search__clear"
                        aria-label={t('notices.clearFilter', 'Clear filter')}
                        onClick={() => setTagSearch('')}
                    >
                        <span aria-hidden="true">×</span>
                    </button>
                )}
            </div>
            <div className="notice-filter__tags">
                <p>{t('notices.filterByTag', 'Filter by tag:')}</p>
                <div className="notice-tags">
                    {filteredTags.map((tag) => (
                        <button
                            type="button"
                            key={tag}
                            className="notice-tag"
                            aria-pressed={selectedTag === tag}
                            onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                        >
                            {tag}
                        </button>
                    ))}
                    {selectedTag && (
                        <button className="notice-filter__clear" type="button" onClick={() => setSelectedTag(null)}>
                            {t('notices.clearFilter', 'Clear')}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

const Notices = ({ singleNoticeId, initialPosts }) => {
    const { t, i18n } = useTranslation();
    const [selectedTag, setSelectedTag] = useState(null);

    const currentLang = i18n.language.split('-')[0];

    const displayNotices = useMemo(() => {
        if (singleNoticeId) {
            return noticesById.get(singleNoticeId) || [];
        } else if (selectedTag) {
            return noticesByTag.get(selectedTag) || [];
        }
        return sortedNotices;
    }, [singleNoticeId, selectedTag]);

    // SEO management for single notice view
    const currentNotice = singleNoticeId ? noticesById.get(singleNoticeId)?.[0] : null;
    const contactTopic = GUIDE_TOPICS.get(singleNoticeId);

    // Helper to get localized field or fallback to English
    const getLocalizedField = useCallback((fieldObj) => {
        if (!fieldObj) return '';
        if (typeof fieldObj === 'string') return fieldObj;
        return fieldObj[currentLang] || fieldObj['en'] || '';
    }, [currentLang]);

    useSeo(
        getLocalizedField(currentNotice?.seoTitle) || (singleNoticeId ? null : t('notices.seoTitle', 'News - SmallPush')),
        getLocalizedField(currentNotice?.seoDescription) || (singleNoticeId ? null : t('notices.seoDescription', 'Latest news and updates from SmallPush.')),
        {
            keywords: getLocalizedField(currentNotice?.keywords) || t('notices.seoKeywords', 'news, updates, technology, smallpush'),
            type: singleNoticeId ? 'article' : 'website',
            url: globalThis.location?.href,
            image: currentNotice?.image || '/logo.png'
        }
    );

    const [posts, setPosts] = useState(initialPosts || {});

    useEffect(() => {
        if (!singleNoticeId) return;

        let ignore = false;

        const loadPost = async () => {
            const lang = currentLang === 'es' ? 'es' : currentLang === 'ca' ? 'ca' : 'en';
            const notice = displayNotices[0];
            if (!notice) return;

            try {
                const loaders = noticeLoadersMap.get(notice.id);
                if (loaders) {
                    const loader = (lang !== 'en' ? loaders[lang] : undefined) || loaders.en;
                    if (loader) {
                        const content = await loader();
                        if (!ignore) {
                            setPosts((prev) => ({ ...prev, [notice.id]: content }));
                        }
                        return;
                    }
                }

                if (import.meta.env.DEV) {
                    console.error(`Failed to load notice: ${notice.filename}`);
                }
            } catch (error) {
                if (import.meta.env.DEV) {
                    console.error(`Error loading notice: ${notice.filename}`, error);
                }
            }
        };

        loadPost();

        return () => {
            ignore = true;
        };
    }, [currentLang, displayNotices, singleNoticeId]);

    useEffect(() => {
        if (typeof document === 'undefined') return undefined;

        const existing = document.getElementById('article-jsonld');
        if (!currentNotice) {
            existing?.remove();
            return undefined;
        }

        const origin = window.location.origin;
        const articleUrl = `${origin}/news/${currentNotice.id}`;
        const imageUrl = currentNotice.image?.startsWith('http')
            ? currentNotice.image
            : `${origin}${currentNotice.image || '/logo.png'}`;

        const articleLd = {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: getLocalizedField(currentNotice.seoTitle),
            description: getLocalizedField(currentNotice.seoDescription),
            image: imageUrl,
            datePublished: currentNotice.date,
            author: {
                '@type': 'Organization',
                name: 'SmallPush',
                url: origin,
            },
            publisher: {
                '@type': 'Organization',
                name: 'SmallPush',
                logo: {
                    '@type': 'ImageObject',
                    url: `${origin}/logo.png`,
                },
            },
            mainEntityOfPage: {
                '@type': 'WebPage',
                '@id': articleUrl,
            },
        };

        const script = existing || document.createElement('script');
        script.id = 'article-jsonld';
        script.type = 'application/ld+json';
        script.textContent = JSON.stringify(articleLd);
        if (!existing) {
            document.head.appendChild(script);
        }

        return () => {
            document.getElementById('article-jsonld')?.remove();
        };
    }, [currentNotice, getLocalizedField]);

    return (
        <div id="notices">
            {singleNoticeId ? (
                <div className="notice-back">
                    <Link to="/news" className="editorial-button editorial-button--text">
                        <span aria-hidden="true">←</span>{t('notices.back', 'Back to News')}
                    </Link>
                    <p>{t('notices.itemTitle', 'News Item')}</p>
                </div>
            ) : (
                <>
                    <h1 className="editorial-title">{t('notices.title', 'News')}</h1>
                    <NoticeFilter selectedTag={selectedTag} setSelectedTag={setSelectedTag} t={t} />
                </>
            )}

            <div className={singleNoticeId ? undefined : 'notice-grid'}>
                {displayNotices.map((notice) => (
                    <article key={notice.id} className={singleNoticeId ? 'notice-article' : 'editorial-card notice-card'}>
                        <div className="notice-meta">
                            <time dateTime={notice.date}>{notice.date}</time>
                            {notice.tags && (
                                <div className="notice-tags">
                                    {notice.tags.map((tag) => singleNoticeId ? (
                                        <span className="notice-tag" key={tag}>{tag}</span>
                                    ) : (
                                        <button
                                            type="button"
                                            className="notice-tag"
                                            key={tag}
                                            aria-pressed={selectedTag === tag}
                                            onClick={() => setSelectedTag(tag)}
                                        >
                                            {tag}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div className="markdown-content">
                            {singleNoticeId ? (
                                posts[notice.id] ? (
                                    <NoticeContent content={posts[notice.id]} />
                                ) : (
                                    <p className="text-muted">{t('notices.loading', 'Loading content...')}</p>
                                )
                            ) : (
                                <>
                                    <h2>
                                        <Link to={`/news/${notice.id}`} className="text-reset text-decoration-none">
                                            {formatNoticeTitle(getLocalizedField(notice.seoTitle))}
                                        </Link>
                                    </h2>
                                    <p>{getLocalizedField(notice.seoDescription)}</p>
                                </>
                            )}
                        </div>
                        {singleNoticeId ? (
                            <div className="inverse-panel editorial-callout notice-cta">
                                <div>
                                    <h2>{t('notices.cta.title', '¿Necesitas implantar esto en tu entidad?')}</h2>
                                    <p className="editorial-lead">
                                        {t('notices.cta.text', 'En SmallPush te ayudamos a configurar tu CiviCRM, pasarelas de pago y modelos fiscales. Solicita una sesión de diagnóstico gratuita de 30 minutos.')}
                                    </p>
                                </div>
                                <HashLink
                                    to={contactHref({ topic: contactTopic, source: `/news/${notice.id}` })}
                                    className="editorial-button editorial-button--light"
                                >
                                    {contactTopic ? t(`notices.cta.${contactTopic}`) : t('notices.cta.button', 'Solicitar diagnóstico gratuito')}
                                    <span aria-hidden="true">→</span>
                                </HashLink>
                            </div>
                        ) : (
                            <Link className="notice-card__link" to={`/news/${notice.id}`}>
                                {t('notices.readMore', 'Read More')} <span aria-hidden="true">→</span>
                            </Link>
                        )}
                    </article>
                ))}
            </div>
            {displayNotices.length === 0 && (
                <p className="text-muted">{t('notices.notFound', 'News item not found.')}</p>
            )}
        </div>
    );
};

export default Notices;
