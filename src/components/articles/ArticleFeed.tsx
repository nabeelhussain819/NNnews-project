'use client';

import { ChevronDown, Newspaper, ServerCrash } from 'lucide-react';
import type { ReactNode } from 'react';

import type { ArticlesFeed } from '@/hooks/useArticles';

import { Button } from '@/components/ui/Button';
import { EmptyState, Spinner } from '@/components/ui/Feedback';
import { limitPerGroup } from '@/lib/utils/array';
import { ArticleGrid, ArticleGridSkeleton } from './ArticleGrid';
import { ProviderStatusBar } from './ProviderStatusBar';

export type ArticleFeedProps = {
  feed: ArticlesFeed;
  emptyAction?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  collapsedPerSource?: number;
  expanded?: boolean;
  onExpand?: () => void;
};

export function ArticleFeed({
  feed,
  emptyAction,
  emptyTitle = 'No articles match these filters',
  emptyDescription = 'Try a different keyword, widen the date range, or add another source.',
  collapsedPerSource,
  expanded = false,
  onExpand,
}: ArticleFeedProps) {
  const settled = !feed.isLoading && !feed.isRefreshing;

  if (feed.articles.length === 0 && !settled) {
    return <ArticleGridSkeleton />;
  }

  if (feed.error && feed.articles.length === 0) {
    return (
      <EmptyState
        icon={ServerCrash}
        tone="danger"
        title="Could not load articles"
        description={feed.error.message}
        action={
          <Button variant="primary" onClick={feed.refetch}>
            Try again
          </Button>
        }
      />
    );
  }

  if (feed.articles.length === 0 && settled) {
    return (
      <EmptyState
        icon={Newspaper}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  const collapsed = collapsedPerSource !== undefined && !expanded;

  const articles = collapsed
    ? limitPerGroup(feed.articles, (article) => article.providerId, collapsedPerSource)
    : feed.articles;

  const hiddenCount = feed.articles.length - articles.length;

  return (
    <div className="flex flex-col gap-4">
      <ProviderStatusBar providers={feed.providers} />

      <ArticleGrid articles={articles} dimmed={feed.isRefreshing} />

      <div className="flex flex-col items-center gap-2 pt-2">
        {collapsed ? (
          <Button
            variant="primary"
            onClick={onExpand}
            icon={<ChevronDown className="size-4" aria-hidden />}
          >
            View more
          </Button>
        ) : feed.hasNextPage ? (
          <Button
            variant="secondary"
            onClick={feed.fetchNextPage}
            disabled={feed.isFetchingNextPage}
            icon={feed.isFetchingNextPage ? <Spinner /> : undefined}
          >
            {feed.isFetchingNextPage ? 'Loading…' : 'Load more articles'}
          </Button>
        ) : (
          <p className="text-xs text-muted">You have reached the end of these results.</p>
        )}

        <p className="text-xs text-muted" aria-live="polite">
          {collapsed
            ? `Showing ${articles.length} articles, ${collapsedPerSource} per source`
            : `Showing ${articles.length}${
                feed.total !== null ? ` of about ${feed.total.toLocaleString()}` : ''
              } articles`}
          {collapsed && hiddenCount > 0 ? ` · ${hiddenCount} more loaded` : ''}
        </p>
      </div>
    </div>
  );
}
