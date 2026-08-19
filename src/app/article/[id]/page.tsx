import { Suspense } from 'react';

import { ArticleDetail } from '@/components/articles/ArticleDetail';

export default async function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <Suspense fallback={null}>
      <ArticleDetail id={decodeURIComponent(id)} />
    </Suspense>
  );
}
