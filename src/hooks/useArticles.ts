'use client';

import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import type { Article, ArticleFacets } from '@/types/article';
import type { ArticlesResponse, MetaResponse, ProviderStatus } from '@/types/api';
import type { ArticleQuery } from '@/types/filters';

import { fetchArticles, fetchMeta } from '@/lib/api/client';
import { queryKeys } from '@/lib/query/keys';
import {
  HEADLINES_QUERY,
  selectBreaking,
  selectHero,
  selectTopStories,
} from '@/lib/articles/headlines';
import { uniqueBy } from '@/lib/utils/array';

const HOUR = 60 * 60 * 1000;

export function useMeta() {
  return useQuery<MetaResponse>({
    queryKey: queryKeys.meta(),
    queryFn: ({ signal }) => fetchMeta(signal),
    staleTime: HOUR,
    gcTime: 24 * HOUR,
  });
}

export type ArticlesFeed = {
  articles: Article[];
  facets: ArticleFacets;
  providers: ProviderStatus[];
  total: number | null;
  isLoading: boolean;
  isRefreshing: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  fetchNextPage: () => void;
  error: Error | null;
  refetch: () => void;
};

const EMPTY_FACETS: ArticleFacets = { sources: [], authors: [], categories: [] };

export function useArticles(query: ArticleQuery, enabled = true): ArticlesFeed {
  const result = useInfiniteQuery<ArticlesResponse>({
    queryKey: queryKeys.articles(query),
    queryFn: ({ pageParam, signal }) => fetchArticles({ ...query, page: pageParam as number }, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
    placeholderData: keepPreviousData,
    enabled,
  });

  const pages = result.data?.pages ?? [];

  const articles = useMemo(() => {
    const loaded = result.data?.pages ?? [];
    return uniqueBy(loaded.flatMap((page) => page.items), (article) => article.id);
  }, [result.data]);

  const latest = pages.at(-1);
  const first = pages[0];

  return {
    articles,
    facets: first?.facets ?? EMPTY_FACETS,
    providers: latest?.providers ?? [],
    total: first?.total ?? null,
    isLoading: result.isPending,
    isRefreshing: result.isPlaceholderData || (result.isFetching && !result.isFetchingNextPage),
    isFetchingNextPage: result.isFetchingNextPage,
    hasNextPage: result.hasNextPage,
    fetchNextPage: () => {
      if (result.hasNextPage && !result.isFetchingNextPage) void result.fetchNextPage();
    },
    error: result.error,
    refetch: () => void result.refetch(),
  };
}

export type Headlines = {
  hero: Article[];
  breaking: Article[];
  topStories: Article[];
  isLoading: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
};

export function useHeadlines(enabled = true): Headlines {
  const feed = useArticles(HEADLINES_QUERY, enabled);

  const derived = useMemo(() => {
    const hero = selectHero(feed.articles);

    return {
      hero,
      breaking: selectBreaking(feed.articles),
      topStories: selectTopStories(feed.articles, hero),
    };
  }, [feed.articles]);

  return {
    ...derived,
    isLoading: feed.isLoading,
    hasNextPage: feed.hasNextPage,
    isFetchingNextPage: feed.isFetchingNextPage,
    fetchNextPage: feed.fetchNextPage,
  };
}
