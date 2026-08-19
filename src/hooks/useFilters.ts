'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';

import type { ArticleQuery } from '@/types/filters';

import {
  DEFAULT_QUERY,
  countActiveFilters,
  parseArticleQuery,
  serialiseArticleQuery,
} from '@/lib/query/schema';
import { toggle } from '@/lib/utils/array';

type ListKey = {
  [K in keyof ArticleQuery]: ArticleQuery[K] extends readonly string[] ? K : never;
}[keyof ArticleQuery];

export type FiltersController = {
  query: ArticleQuery;
  activeCount: number;
  patch: (changes: Partial<ArticleQuery>) => void;
  toggleValue: (key: ListKey, value: string) => void;
  replace: (query: ArticleQuery) => void;
  reset: () => void;
};

export function useFilters(): FiltersController {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const query = useMemo(() => parseArticleQuery(searchParams), [searchParams]);

  const commit = useCallback(
    (next: ArticleQuery) => {
      const params = serialiseArticleQuery(next).toString();
      router.replace(params ? `${pathname}?${params}` : pathname, { scroll: false });
    },
    [pathname, router],
  );

  const patch = useCallback(
    (changes: Partial<ArticleQuery>) => {
      commit({ ...query, ...changes, page: DEFAULT_QUERY.page });
    },
    [commit, query],
  );

  const toggleValue = useCallback<FiltersController['toggleValue']>(
    (key, value) => {
      patch({ [key]: toggle(query[key] as string[], value) } as Partial<ArticleQuery>);
    },
    [patch, query],
  );

  const reset = useCallback(() => commit(DEFAULT_QUERY), [commit]);

  return {
    query,
    activeCount: countActiveFilters(query),
    patch,
    toggleValue,
    replace: commit,
    reset,
  };
}
