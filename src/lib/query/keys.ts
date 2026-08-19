import type { ArticleQuery } from '@/types/filters';

import { serialiseArticleQuery } from '@/lib/query/schema';

export const queryKeys = {
  all: ['news'] as const,

  meta: () => [...queryKeys.all, 'meta'] as const,

  articles: (query: ArticleQuery) => {
    const params = serialiseArticleQuery({ ...query, page: 1 });
    params.delete('page');
    return [...queryKeys.all, 'articles', params.toString()] as const;
  },
} as const;
