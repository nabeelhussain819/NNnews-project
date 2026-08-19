import type { ApiError, ArticlesResponse, MetaResponse } from '@/types/api';
import type { ArticleQuery } from '@/types/filters';

import { serialiseArticleQuery } from '@/lib/query/schema';

export class ApiRequestError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
  }
}

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(path, { signal, headers: { accept: 'application/json' } });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiError | null;
    throw new ApiRequestError(body?.message ?? `Request failed (${response.status})`, response.status);
  }

  return (await response.json()) as T;
}

export function fetchArticles(query: ArticleQuery, signal?: AbortSignal): Promise<ArticlesResponse> {
  return request<ArticlesResponse>(`/api/articles?${serialiseArticleQuery(query)}`, signal);
}

export function fetchMeta(signal?: AbortSignal): Promise<MetaResponse> {
  return request<MetaResponse>('/api/meta', signal);
}
