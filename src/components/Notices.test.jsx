import React from 'react';
import { render, screen, cleanup, fireEvent, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Notices from './Notices';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key, fallback) => {
      if (typeof fallback === 'string') return fallback;
      if (fallback && typeof fallback === 'object' && fallback.defaultValue) return fallback.defaultValue;
      return key;
    },
    i18n: { changeLanguage: vi.fn(), language: 'en' }
  }),
}));

vi.mock('../utils/useSeo', () => ({
  default: vi.fn(),
}));

vi.mock('../data/notices', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    notices: [
      ...actual.notices,
      {
        id: 'fake-notice',
        filename: 'does_not_exist.md',
        date: '2026-04-01',
        seoTitle: { en: 'Fake' },
        seoDescription: { en: 'Fake' },
        tags: ['FakeTag']
      }
    ]
  };
});

describe('Notices Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  const renderNotices = (props = {}) => {
    return render(
      <MemoryRouter>
        <Notices {...props} />
      </MemoryRouter>
    );
  };

  it('renders guides list title', async () => {
    await act(async () => {
      renderNotices();
    });
    expect(screen.getByText('Guides')).toBeInTheDocument();
  });

  it.each([
    ['civicrm-bizum-redsys-donaciones', 'payments'],
    ['civicrm-modelo-182-guia-fiscal', 'modelo182'],
  ])('links %s to its contact topic', async (id, topic) => {
    await act(async () => {
      renderNotices({ singleNoticeId: id });
    });
    expect(screen.getByRole('link', { name: `notices.cta.${topic}` })).toHaveAttribute(
      'href', `/en?tema=${topic}&origen=%2Fnews%2F${id}#contact`,
    );
  });

  it('renders notices tags', async () => {
    await act(async () => {
      renderNotices();
    });
    const aiTags = screen.getAllByText('AI');
    expect(aiTags.length).toBeGreaterThan(0);
    expect(aiTags[0]).toBeInTheDocument();
  });

  it('can filter by tag', async () => {
    await act(async () => {
      renderNotices();
    });

    const filterInput = screen.getByPlaceholderText('Search tags...');
    await act(async () => {
      fireEvent.change(filterInput, { target: { value: 'AI' } });
    });

    expect(screen.getAllByText('AI').length).toBeGreaterThan(0);

    const clearButton = screen.getByRole('button', { name: 'Clear filter' });
    expect(clearButton).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(clearButton);
    });
    expect(filterInput.value).toBe('');
  });

  it('can select a tag to filter notices', async () => {
    await act(async () => {
      renderNotices();
    });

    const filterTags = screen.getAllByText('AI');
    const filterTag = filterTags[0];

    await act(async () => {
      fireEvent.click(filterTag);
    });

    const clearFilterLink = screen.getByText('Clear');
    expect(clearFilterLink).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(clearFilterLink);
    });

    expect(screen.queryByText('Clear')).not.toBeInTheDocument();
  });

  it('renders a specific single guide with reading time, TOC, and related guides', async () => {
    await act(async () => {
      renderNotices({ singleNoticeId: 'civicrm-tuning' });
    });

    expect(screen.getByText('Technical guide')).toBeInTheDocument();
    expect(screen.getByText('Back to guides')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByText('Loading content...')).not.toBeInTheDocument();
    });

    expect(screen.getByText(/min read/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Related guides' })).toBeInTheDocument();
  });

  it('handles error in fetchNotices catch block gracefully', async () => {
    vi.stubEnv('DEV', true);
    const errorSpy = vi.spyOn(console, 'error').mockImplementation((msg) => {
      if (typeof msg === 'string' && msg.includes('Failed to load notice: does_not_exist.md')) {
        throw new Error('Simulated load error to trigger catch block');
      }
    });

    await act(async () => {
      renderNotices({ singleNoticeId: 'fake-notice' });
    });

    expect(errorSpy).toHaveBeenCalledWith(
      'Error loading notice: does_not_exist.md',
      expect.any(Error)
    );

    vi.unstubAllEnvs();
    errorSpy.mockRestore();
  });
});
