'use client';

import { ChevronDown } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

import type { ArticleQuery } from '@/types/filters';

import { ArticleFeed } from '@/components/articles/ArticleFeed';
import { ArticleGrid, ArticleGridSkeleton } from '@/components/articles/ArticleGrid';
import { HeroCarousel } from '@/components/articles/HeroCarousel';
import { ActiveFilters } from '@/components/filters/ActiveFilters';
import { FilterPanel } from '@/components/filters/FilterPanel';
import { InlineFilterBar } from '@/components/filters/InlineFilterBar';
import { MarqueeBanner } from '@/components/layout/MarqueeBanner';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { Spinner } from '@/components/ui/Feedback';
import { useArticles, useHeadlines, useMeta } from '@/hooks/useArticles';
import { useFilters } from '@/hooks/useFilters';
import { usePreferences } from '@/hooks/usePreferences';
import { serialiseArticleQuery } from '@/lib/query/schema';

const LATEST_PER_SOURCE = 3;
const TOP_STORIES_STEP = 6;

export function NewsPage() {
  const filters = useFilters();
  const preferencesController = usePreferences();
  const { preferences, hydrated, hasPreferences } = preferencesController;

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [latestExpanded, setLatestExpanded] = useState(false);
  const [topStoriesShown, setTopStoriesShown] = useState(TOP_STORIES_STEP);

  const effectiveQuery = useMemo<ArticleQuery>(() => {
    if (!hasPreferences) return filters.query;

    const preferred = <T,>(explicit: readonly T[], saved: readonly T[]): T[] =>
      explicit.length > 0 ? [...explicit] : [...saved];

    return {
      ...filters.query,
      providers: preferred(filters.query.providers, preferences.providers),
      categories: preferred(filters.query.categories, preferences.categories),
      sources: preferred(filters.query.sources, preferences.sources),
      authors: preferred(filters.query.authors, preferences.authors),
    };
  }, [hasPreferences, filters.query, preferences]);

  const feed = useArticles(effectiveQuery, hydrated);
  const headlines = useHeadlines(hydrated);
  const meta = useMeta();

  const queryFingerprint = useMemo(
    () => serialiseArticleQuery({ ...effectiveQuery, page: 1 }).toString(),
    [effectiveQuery],
  );

  useEffect(() => {
    setLatestExpanded(false);
  }, [queryFingerprint]);

  const hasLocalTopStories = topStoriesShown < headlines.topStories.length;
  const canLoadMoreTopStories = hasLocalTopStories || headlines.hasNextPage;

  const loadMoreTopStories = useCallback(() => {
    if (!hasLocalTopStories && headlines.hasNextPage) headlines.fetchNextPage();
    setTopStoriesShown((shown) => shown + TOP_STORIES_STEP);
  }, [hasLocalTopStories, headlines]);

  return (
    <>
      <div className="mx-auto max-w-7xl animate-fade-in px-4 pt-6 sm:px-6">
        <HeroCarousel articles={headlines.hero} isLoading={headlines.isLoading} />
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <InlineFilterBar filters={filters} onOpenFilters={() => setFiltersOpen(true)} />
      </div>

      <main id="main" className="mx-auto max-w-7xl animate-rise px-4 py-6 sm:px-6">
        <section className="flex min-w-0 flex-col gap-4">
          <SectionHeading title={hasPreferences ? 'Your feed' : 'Latest news'} />

          <ActiveFilters filters={filters} meta={meta.data} />

          <ArticleFeed
            feed={feed}
            collapsedPerSource={LATEST_PER_SOURCE}
            expanded={latestExpanded}
            onExpand={() => setLatestExpanded(true)}
            emptyAction={
              filters.activeCount > 0 ? (
                <Button variant="primary" onClick={filters.reset}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        </section>
      </main>

      <MarqueeBanner title="Top Stories" />

      <section id="top-stories" className="mx-auto max-w-7xl animate-rise px-4 py-8 sm:px-6">
        <SectionHeading title="Top stories" />

        <div className="mt-4 flex flex-col gap-4">
          {headlines.isLoading ? (
            <ArticleGridSkeleton count={TOP_STORIES_STEP} />
          ) : (
            <>
              <ArticleGrid articles={headlines.topStories.slice(0, topStoriesShown)} />

              <div className="flex justify-center pt-2">
                {canLoadMoreTopStories ? (
                  <Button
                    variant="secondary"
                    onClick={loadMoreTopStories}
                    disabled={headlines.isFetchingNextPage}
                    icon={
                      headlines.isFetchingNextPage ? (
                        <Spinner />
                      ) : (
                        <ChevronDown className="size-4" aria-hidden />
                      )
                    }
                  >
                    {headlines.isFetchingNextPage ? 'Loading…' : 'Load more'}
                  </Button>
                ) : (
                  <p className="text-xs text-muted">No more top stories.</p>
                )}
              </div>
            </>
          )}
        </div>
      </section>

      <Drawer open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filters" side="right">
        <FilterPanel filters={filters} meta={meta.data} facets={feed.facets} />
      </Drawer>

    </>
  );
}

function SectionHeading({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-3 border-b-4 border-brand pb-3">
      <h2 className="text-2xl font-bold uppercase tracking-wide text-text lg:text-3xl">{title}</h2>
    </div>
  );
}
