import React, { useState, useMemo, useCallback, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { HashLink } from 'react-router-hash-link';
import { notices } from '../data/notices';
import { contactHref, GUIDE_TOPICS } from '../config/contact';
import useSeo from '../utils/useSeo';
import { localizePath, normalizeLang } from '../utils/localePath';
import remarkGfm from 'remark-gfm';
import MermaidChart from './MermaidChart';
import Icon from './Icon';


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

function slugifyHeading(text = '') {
    return text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-');
}

function extractText(children) {
    return React.Children.toArray(children)
        .map((child) => {
            if (typeof child === 'string' || typeof child === 'number') return String(child);
            if (React.isValidElement(child)) return extractText(child.props?.children);
            return '';
        })
        .join('');
}

function extractH2Headings(markdown = '') {
    const headings = [];
    let inFence = false;

    for (const line of markdown.split('\n')) {
        if (/^\s*```/.test(line)) {
            inFence = !inFence;
            continue;
        }
        if (inFence) continue;
        const match = /^##\s+(.+?)\s*#*\s*$/.exec(line);
        if (match) {
            const text = match[1].replace(/[`*_~]/g, '').trim();
            const id = slugifyHeading(text);
            if (id) headings.push({ id, text });
        }
    }

    return headings;
}

function estimateReadingMinutes(markdown = '') {
    const withoutCode = markdown.replace(/```[\s\S]*?```/g, ' ');
    const words = withoutCode.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
}

function getRelatedNotices(currentNotice) {
    if (!currentNotice) return [];
    const currentTags = new Set(currentNotice.tags || []);
    return sortedNotices
        .filter((item) => item.id !== currentNotice.id)
        .map((item) => ({
            notice: item,
            shared: (item.tags || []).filter((tag) => currentTags.has(tag)).length,
        }))
        .sort((a, b) => b.shared - a.shared || new Date(b.notice.date) - new Date(a.notice.date))
        .slice(0, 3)
        .map(({ notice }) => notice);
}

// ----------------------------------------------

const NoticeContent = ({ content }) => {
    return (
        <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
                h1: ({ children }) => <h1>{children}</h1>,
                h2: ({ children }) => {
                    const id = slugifyHeading(extractText(children));
                    return <h2 id={id || undefined}>{children}</h2>;
                },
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
        const query = tagSearch.trim().toLowerCase();
        if (!query) return moduleUniqueTags;
        return moduleUniqueTags.filter((tag) => {
            const label = t(`notices.tags.${tag}`, tag).toLowerCase();
            return tag.toLowerCase().includes(query) || label.includes(query);
        });
    }, [tagSearch, t]);

    return (
        <div className="editorial-card notice-filter">
            <div className="notice-search">
                <Icon name="magnifying-glass" size={16} className="notice-search__icon" />
                <input
                    type="text"
                    className="form-control"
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
                            {t(`notices.tags.${tag}`, tag)}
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

    const currentLang = normalizeLang(i18n?.language);

    const displayNotices = useMemo(() => {
        if (singleNoticeId) {
            return noticesById.get(singleNoticeId) || [];
        } else if (selectedTag) {
            return noticesByTag.get(selectedTag) || [];
        }
        return sortedNotices;
    }, [singleNoticeId, selectedTag]);

    const currentNotice = singleNoticeId ? noticesById.get(singleNoticeId)?.[0] : null;
    const contactTopic = GUIDE_TOPICS.get(singleNoticeId);

    const getLocalizedField = useCallback((fieldObj) => {
        if (!fieldObj) return '';
        if (typeof fieldObj === 'string') return fieldObj;
        return fieldObj[currentLang] || fieldObj['en'] || '';
    }, [currentLang]);

    useSeo(
        getLocalizedField(currentNotice?.seoTitle) || (singleNoticeId ? null : t('notices.seoTitle', 'Guides - SmallPush')),
        getLocalizedField(currentNotice?.seoDescription) || (singleNoticeId ? null : t('notices.seoDescription', 'Technical guides and practical articles from SmallPush.')),
        {
            keywords: getLocalizedField(currentNotice?.keywords) || t('notices.seoKeywords', 'civicrm, guides, tutorials, smallpush'),
            type: singleNoticeId ? 'article' : 'website',
            url: globalThis.location
                ? new URL(localizePath(singleNoticeId ? `/news/${singleNoticeId}` : '/news', currentLang), globalThis.location.origin).href
                : undefined,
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
        const articleUrl = `${origin}${localizePath(`/news/${currentNotice.id}`, currentLang)}`;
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
    }, [currentNotice, currentLang, getLocalizedField]);

    const currentContent = currentNotice ? posts[currentNotice.id] : null;
    const readingMinutes = useMemo(
        () => (currentContent ? estimateReadingMinutes(currentContent) : null),
        [currentContent],
    );
    const tocHeadings = useMemo(
        () => (currentContent ? extractH2Headings(currentContent) : []),
        [currentContent],
    );
    const relatedNotices = useMemo(
        () => getRelatedNotices(singleNoticeId ? noticesById.get(singleNoticeId)?.[0] : null),
        [singleNoticeId],
    );

    return (
        <div id="notices">
            {singleNoticeId ? (
                <div className="notice-back">
                    <Link to={localizePath('/news', currentLang)} className="editorial-button editorial-button--text">
                        <span aria-hidden="true">←</span>{t('notices.back', 'Back to guides')}
                    </Link>
                    <p>{t('notices.itemTitle', 'Technical guide')}</p>
                </div>
            ) : (
                <>
                    <h1 className="editorial-title">{t('notices.title', 'Guides')}</h1>
                    <NoticeFilter selectedTag={selectedTag} setSelectedTag={setSelectedTag} t={t} />
                </>
            )}

            <div className={singleNoticeId ? undefined : 'notice-grid'}>
                {displayNotices.map((notice) => (
                    <article key={notice.id} className={singleNoticeId ? 'notice-article' : 'editorial-card notice-card'}>
                        <div className="notice-meta">
                            <time dateTime={notice.date}>{notice.date}</time>
                            {singleNoticeId && readingMinutes && (
                                <span className="notice-reading-time">
                                    {t('notices.readingTime', {
                                        minutes: readingMinutes,
                                        defaultValue: `${readingMinutes} min read`,
                                    })}
                                </span>
                            )}
                            {notice.tags && (
                                <div className="notice-tags">
                                    {notice.tags.map((tag) => {
                                        const tagLabel = t(`notices.tags.${tag}`, tag);
                                        return singleNoticeId ? (
                                            <span className="notice-tag" key={tag}>{tagLabel}</span>
                                        ) : (
                                            <button
                                                type="button"
                                                className="notice-tag"
                                                key={tag}
                                                aria-pressed={selectedTag === tag}
                                                onClick={() => setSelectedTag(tag)}
                                            >
                                                {tagLabel}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                        {singleNoticeId && tocHeadings.length >= 3 && (
                            <nav className="editorial-card notice-toc" aria-label={t('notices.tocTitle', 'In this guide')}>
                                <p className="notice-toc__title">{t('notices.tocTitle', 'In this guide')}</p>
                                <ol>
                                    {tocHeadings.map((heading) => (
                                        <li key={heading.id}>
                                            <a href={`#${heading.id}`}>{heading.text}</a>
                                        </li>
                                    ))}
                                </ol>
                            </nav>
                        )}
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
                                        <Link to={localizePath(`/news/${notice.id}`, currentLang)} className="text-reset text-decoration-none">
                                            {formatNoticeTitle(getLocalizedField(notice.seoTitle))}
                                        </Link>
                                    </h2>
                                    <p>{getLocalizedField(notice.seoDescription)}</p>
                                </>
                            )}
                        </div>
                        {singleNoticeId ? (
                            <>
                                <div className="inverse-panel editorial-callout notice-cta">
                                    <div>
                                        <h2>{t('notices.cta.title', '¿Necesitas implantar esto en tu entidad?')}</h2>
                                        <p className="editorial-lead">
                                            {t('notices.cta.text', 'En SmallPush te ayudamos a configurar tu CiviCRM, pasarelas de pago y modelos fiscales. Solicita una sesión de diagnóstico gratuita de 30 minutos.')}
                                        </p>
                                    </div>
                                    <HashLink
                                        to={contactHref({ topic: contactTopic, source: `/news/${notice.id}`, lang: currentLang })}
                                        className="editorial-button editorial-button--light"
                                    >
                                        {contactTopic ? t(`notices.cta.${contactTopic}`) : t('notices.cta.button', 'Solicitar diagnóstico gratuito')}
                                        <span aria-hidden="true">→</span>
                                    </HashLink>
                                </div>
                                {relatedNotices.length > 0 && (
                                    <section className="notice-related" aria-labelledby="related-guides-title">
                                        <h2 id="related-guides-title" className="editorial-heading">
                                            {t('notices.relatedTitle', 'Related guides')}
                                        </h2>
                                        <div className="editorial-grid editorial-grid--three">
                                            {relatedNotices.map((related) => (
                                                <Link
                                                    key={related.id}
                                                    to={localizePath(`/news/${related.id}`, currentLang)}
                                                    className="editorial-card notice-related__card"
                                                >
                                                    <time dateTime={related.date}>{related.date}</time>
                                                    <h3>{formatNoticeTitle(getLocalizedField(related.seoTitle))}</h3>
                                                </Link>
                                            ))}
                                        </div>
                                    </section>
                                )}
                            </>
                        ) : (
                            <Link className="notice-card__link" to={localizePath(`/news/${notice.id}`, currentLang)}>
                                {t('notices.readMore', 'Read More')} <span aria-hidden="true">→</span>
                            </Link>
                        )}
                    </article>
                ))}
            </div>
            {displayNotices.length === 0 && (
                <p className="text-muted">{t('notices.notFound', 'Guide not found.')}</p>
            )}
        </div>
    );
};

export default Notices;
