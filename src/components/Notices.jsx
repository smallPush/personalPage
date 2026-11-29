import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Row, Col, Button, Badge, Form } from 'react-bootstrap';
import ReactMarkdown from 'react-markdown';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { HashLink } from 'react-router-hash-link';
import { notices } from '../data/notices';
import { contactHref, GUIDE_TOPICS } from '../config/contact';
import useSeo from '../utils/useSeo';
import GlassContainer from './GlassContainer';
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

// ----------------------------------------------

const NoticeContent = ({ content, singleNoticeId, noticeId, t }) => {
    const lines = useMemo(() => content.split('\n'), [content]);
    const isTruncated = !singleNoticeId && lines.length > 10;
    const displayContent = useMemo(() => {
        if (singleNoticeId) return content;
        return isTruncated ? lines.slice(0, 10).join('\n') + '...' : content;
    }, [content, singleNoticeId, lines, isTruncated]);

    return (
        <>
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                    h1: ({ children }) => singleNoticeId ? <h1>{children}</h1> : <h2>{children}</h2>,
                    a: ({ ...props }) => {
                        const href = props.href || '';
                        const isInternal = href.startsWith('/') || href.startsWith('#');
                        const isHash = href.includes('#');

                        if (isInternal) {
                            if (isHash) {
                                return <HashLink smooth to={href} {...props} />;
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
                    code: ({inline, className, children, ...props}) => {
                        const match = /language-(\w+)/.exec(className || '');
                        if (!inline && match && match[1] === 'mermaid') {
                            const code = String(children).replace(/\n$/, '');
                            return <MermaidChart chart={code} />;
                        }
                        return <code className={className} {...props}>{children}</code>;
                    }
                }}
            >
                {displayContent}
            </ReactMarkdown>
            {isTruncated && (
                <div className="mt-4">
                    <Button as={Link} to={`/news/${noticeId}`} variant="primary" className="rounded-pill px-4">
                        {t('notices.readMore', 'Read More')}
                    </Button>
                </div>
            )}
        </>
    );
};

const NoticeFilter = ({ selectedTag, setSelectedTag, t }) => {
    const [tagSearch, setTagSearch] = useState('');

    const filteredTags = useMemo(() => {
        if (!tagSearch.trim()) return moduleUniqueTags;
        return moduleUniqueTags.filter(tag => tag.toLowerCase().includes(tagSearch.toLowerCase()));
    }, [tagSearch]);

    return (
        <GlassContainer className="mb-5 p-4 rounded-4 position-relative overflow-hidden">
            {/* Decorative glow */}
            <div className="position-absolute top-0 start-0 w-50 h-100 bg-primary opacity-5 blur-3xl z-n1" style={{ filter: 'blur(80px)' }}></div>

            <Row className="align-items-center g-4">
                <Col lg={5}>
                    <div className="position-relative">
                        {/* Search Icon */}
                        <div className="position-absolute top-50 start-0 translate-middle-y ps-3 text-muted">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                        </div>
                        <Form.Control
                            type="text"
                            placeholder={t('notices.searchTagsPlaceholder', 'Search tags...')}
                            value={tagSearch}
                            onChange={(e) => setTagSearch(e.target.value)}
                            className="form-control rounded-pill ps-5 pe-5 py-2 transition-all"
                        />
                        {/* Clear Button */}
                        {tagSearch && (
                            <button
                                onClick={() => setTagSearch('')}
                                className="position-absolute top-50 end-0 translate-middle-y pe-3 bg-transparent border-0 text-muted hover-text-white transition-all"
                                style={{ cursor: 'pointer' }}
                                aria-label={t('notices.clearFilter', 'Clear filter')}
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>
                        )}
                    </div>
                </Col>

                <Col lg={7}>
                    <div className="d-flex flex-wrap align-items-center gap-2">
                        <span className="text-muted small fw-bold text-uppercase tracking-wider me-2">
                            {t('notices.filterByTag', 'Filter by tag:')}
                        </span>
                        {filteredTags.map(tag => (
                            <span
                                key={tag}
                                className={`px-3 py-2 rounded-pill cursor-pointer transition-all ${selectedTag === tag
                                    ? 'tag-badge-active shadow-sm'
                                    : 'tag-badge'
                                    }`}
                                style={{
                                    cursor: 'pointer',
                                    fontSize: '0.85rem',
                                    display: 'inline-block',
                                    transform: selectedTag === tag ? 'scale(1.05)' : 'scale(1)',
                                    transition: 'all 0.2s ease'
                                }}
                                onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                            >
                                {tag}
                            </span>
                        ))}
                        {selectedTag && (
                            <Button
                                variant="link"
                                className="text-decoration-none p-0 ms-1 text-muted small hover-text-white transition-all d-flex align-items-center"
                                onClick={() => setSelectedTag(null)}
                                size="sm"
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="me-1"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                {t('notices.clearFilter', 'Clear')}
                            </Button>
                        )}
                    </div>
                </Col>
            </Row>
        </GlassContainer>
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
            image: currentNotice?.image || '/logo.png' // Fallback to logo if no image
        }
    );

    const [posts, setPosts] = useState(initialPosts || {});

    useEffect(() => {
        let ignore = false;

        const loadPosts = async () => {
            const lang = currentLang === 'es' ? 'es' : currentLang === 'ca' ? 'ca' : 'en';

            const postPromises = displayNotices.map(async (notice) => {
                try {
                    const loaders = noticeLoadersMap.get(notice.id);
                    if (loaders) {
                        // Try localized version first, then fallback to English
                        const loader = (lang !== 'en' ? loaders[lang] : undefined) || loaders.en;
                        if (loader) {
                            return { id: notice.id, content: await loader() };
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
                return { id: notice.id, content: null };
            });

            const results = await Promise.all(postPromises);

            if (!ignore) {
                const loadedPosts = {};
                results.forEach(result => {
                    if (result.content !== null) {
                        loadedPosts[result.id] = result.content;
                    }
                });
                setPosts(loadedPosts);
            }
        };

        loadPosts();

        return () => {
            ignore = true;
        };
    }, [currentLang, displayNotices]);

    const jsonLd = currentNotice && !initialPosts ? {
        "@context": "https://schema.org",
        "@type": "NewsArticle",
        "headline": getLocalizedField(currentNotice.seoTitle),
        "datePublished": currentNotice.date,
        "description": getLocalizedField(currentNotice.seoDescription),
        "author": {
            "@type": "Organization",
            "name": "SmallPush"
        }
    } : null;

    return (
        <div id="notices" className="py-5">
            {jsonLd && (
                <script type="application/ld+json">
                    {JSON.stringify(jsonLd)}
                </script>
            )}
            <div className="d-flex justify-content-between align-items-center mb-5 mt-4">
                {singleNoticeId ? (
                    <p className="text-fluid-lg fw-semibold mb-0">{t('notices.itemTitle', 'News Item')}</p>
                ) : (
                    <h1 className="text-fluid-lg mb-0">{t('notices.title', 'News')}</h1>
                )}
                {singleNoticeId && (
                    <Button as={Link} to="/news" variant="primary" className="rounded-pill px-4">
                        {t('notices.back', 'Back to News')}
                    </Button>
                )}
            </div>

            {!singleNoticeId && (
                <NoticeFilter selectedTag={selectedTag} setSelectedTag={setSelectedTag} t={t} />
            )}
            <Row className="justify-content-center">
                {displayNotices.map((notice) => (
                    <Col key={notice.id} md={12} className="mb-5">
                        <GlassContainer style={{ padding: 'clamp(1.5rem, 5vw, 4rem)' }}>
                            <div className="d-flex justify-content-between text-muted mb-4 pb-3 border-bottom border-white border-opacity-10">
                                <div className="d-flex flex-column gap-2">
                                    <span className="small tracking-widest uppercase">{notice.date}</span>
                                    {notice.tags && (
                                        <div className="d-flex flex-wrap gap-1">
                                            {notice.tags.map(tag => (
                                                <Badge
                                                    key={tag}
                                                    bg="secondary"
                                                    className="opacity-75"
                                                    style={{ cursor: 'pointer', fontSize: '0.75rem' }}
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        if (!singleNoticeId) setSelectedTag(tag);
                                                    }}
                                                >
                                                    {tag}
                                                </Badge>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                {!singleNoticeId && (
                                    <Link to={`/news/${notice.id}`} className="text-primary text-decoration-none small fw-bold align-self-start">
                                        {t('notices.viewLink', 'Permalink').toUpperCase()} →
                                    </Link>
                                )}
                            </div>
                            <div className="markdown-content lead" style={{ opacity: 0.9 }}>
                                {posts[notice.id] ? (
                                    <NoticeContent
                                        content={posts[notice.id]}
                                        singleNoticeId={singleNoticeId}
                                        noticeId={notice.id}
                                        t={t}
                                    />
                                ) : (
                                    <div className="py-5 text-center opacity-50">{t('notices.loading', 'Loading content...')}</div>
                                )}
                            </div>
                            {singleNoticeId && (
                                <div className="mt-5 pt-4 border-top border-white border-opacity-10 text-center">
                                    <div className="p-4 rounded-4 bg-primary bg-opacity-10 border border-primary border-opacity-25 mx-auto" style={{ maxWidth: '720px' }}>
                                        <Badge bg="primary" className="rounded-pill px-3 py-2 mb-3">
                                            {t('notices.cta.badge', 'Soporte Especializado para ONGs')}
                                        </Badge>
                                        <h3 className="h5 fw-bold mb-2">
                                            {t('notices.cta.title', '¿Necesitas implantar esto en tu entidad?')}
                                        </h3>
                                        <p className="small text-muted mb-4">
                                            {t('notices.cta.text', 'En SmallPush te ayudamos a configurar tu CiviCRM, pasarelas de pago y modelos fiscales. Solicita una sesión de diagnóstico gratuita de 30 minutos.')}
                                        </p>
                                        <Button
                                            as={HashLink}
                                            smooth
                                            to={contactHref({ topic: contactTopic, source: `/news/${notice.id}` })}
                                            variant="primary"
                                            className="rounded-pill px-4 py-2 fw-semibold"
                                        >
                                            {contactTopic
                                                ? t(`notices.cta.${contactTopic}`)
                                                : t('notices.cta.button', 'Solicitar diagnóstico gratuito')}
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </GlassContainer>
                    </Col>
                ))}
                {displayNotices.length === 0 && (
                    <Col md={10} className="text-center py-5">
                        <p className="opacity-50">{t('notices.notFound', 'News item not found.')}</p>
                        <Button as={Link} to="/news" variant="primary" className="mt-3">
                            {t('notices.back', 'Back to News')}
                        </Button>
                    </Col>
                )}
            </Row>
        </div>
    );
};

export default Notices;
