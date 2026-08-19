'use client';

import type { Article } from '@/types/article';

import { Skeleton } from '@/components/ui/Feedback';
import { cn } from '@/lib/utils/cn';
import { ArticleCard } from './ArticleCard';

const GRID_CLASS = 'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3';

export function ArticleGrid({ articles, dimmed }: { articles: readonly Article[]; dimmed?: boolean }) {
  return (
    <div
      className={cn(GRID_CLASS, 'transition-opacity duration-300', dimmed && 'opacity-40')}
      aria-busy={dimmed}
    >
      {articles.map((article) => (
        <ArticleCard key={article.id} article={article} />
      ))}
    </div>
  );
}

export function ArticleGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className={GRID_CLASS} aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="overflow-hidden rounded-xl border border-line bg-surface-raised">
          <Skeleton className="aspect-16/9 w-full rounded-none" />
          <div className="flex flex-col gap-2.5 p-4">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
