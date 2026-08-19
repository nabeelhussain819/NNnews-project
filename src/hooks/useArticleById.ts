'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';

import type { Article } from '@/types/article';
import type { ArticlesResponse } from '@/types/api';

import { queryKeys } from '@/lib/query/keys';
import { uniqueBy } from '@/lib/utils/array';
import { useHeadlines } from './useArticles';

export type ArticleLookup = {
  article: Article | null;
  related: Article[];
  isLoading: boolean;
};

const RELATED_SIZE = 3;

export function useArticleById(id: string): ArticleLookup {
  const queryClient = useQueryClient();
  const headlines = useHeadlines(true);

  const pool = useMemo(() => {
    const cached: Article[] = [];

    for (const [, data] of queryClient.getQueriesData({ queryKey: queryKeys.all })) {
      const pages = (data as { pages?: ArticlesResponse[] } | undefined)?.pages;
      if (!pages) continue;
      for (const page of pages) cached.push(...(page.items ?? []));
    }

    return uniqueBy(
      [...headlines.hero, ...headlines.topStories, ...headlines.breaking, ...cached],
      (article) => article.id,
    );
  }, [queryClient, headlines.hero, headlines.topStories, headlines.breaking]);

  const article = pool.find((item) => item.id === id) ?? null;

  const related = useMemo(() => {
    if (!article) return [];
    return pool
      .filter((item) => item.id !== article.id && item.source.id === article.source.id)
      .slice(0, RELATED_SIZE);
  }, [article, pool]);

  return { article, related, isLoading: headlines.isLoading && article === null };
}
