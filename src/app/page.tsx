import { Suspense } from 'react';

import { NewsPage } from '@/components/news/NewsPage';
import { ArticleGridSkeleton } from '@/components/articles/ArticleGrid';
import { HeroPreload } from './hero-preload';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  return (
    <>
      <Suspense fallback={null}>
        <HeroPreload />
      </Suspense>

      <Suspense
        fallback={
          <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <ArticleGridSkeleton />
          </main>
        }
      >
        <NewsPage />
      </Suspense>
    </>
  );
}
