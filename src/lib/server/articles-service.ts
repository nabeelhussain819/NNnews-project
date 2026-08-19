import 'server-only';

import type { Article } from '@/types/article';
import type { ArticlesResponse, ProviderStatus } from '@/types/api';
import type { ArticleQuery } from '@/types/filters';
import type { NewsProvider, ProviderQuery } from '@/lib/providers/types';

import { buildFacets, buildResidualFilter, mergeArticles } from '@/lib/articles/pipeline';
import { resolveProviders } from '@/lib/providers/registry';
import { queryCacheKey } from '@/lib/query/schema';
import { compact } from '@/lib/utils/array';
import { clamp } from '@/lib/utils/guards';
import { createCache, createMemoryStore } from './cache';
import { env } from './env';
import { UpstreamError } from './http';

const DEGRADED_TTL_MS = 30_000;
const RATE_LIMIT_COOLDOWN_MS = 60_000;

const rateLimitedUntil = new Map<string, number>();

const articlesCache = createCache<ArticlesResponse>({
  store: createMemoryStore<ArticlesResponse>(env.cacheMaxEntries),
  lifetime: (response) =>
    response.providers.every((provider) => provider.ok)
      ? { ttlMs: env.cacheTtlMs, staleWhileRevalidateMs: env.cacheStaleWhileRevalidateMs }
      : { ttlMs: DEGRADED_TTL_MS, staleWhileRevalidateMs: 0 },
});

export async function getArticles(
  query: ArticleQuery,
  signal: AbortSignal,
): Promise<ArticlesResponse> {
  const providers = resolveProviders(query.providers);

  if (providers.length === 0) {
    return emptyResponse(query, [
      {
        id: 'guardian',
        label: 'No provider configured',
        ok: false,
        count: 0,
        error: 'Add at least one API key to .env and restart the server.',
      },
    ]);
  }

  const { value, cached } = await articlesCache.resolve(
    `${queryCacheKey(query)}:${providers.map((provider) => provider.id).join('+')}`,
    () => loadFromProviders(query, providers, signal),
  );

  return { ...value, cached };
}

type ProviderOutcome = {
  status: ProviderStatus;
  articles: Article[];
  hasMore: boolean;
  total: number | null;
};

async function loadFromProviders(
  query: ArticleQuery,
  providers: readonly NewsProvider[],
  signal: AbortSignal,
): Promise<ArticlesResponse> {
  const providerQuery = toProviderQuery(query, providers.length);

  const outcomes = await Promise.all(
    providers.map((provider) => callProvider(provider, query, providerQuery, signal)),
  );

  const items = mergeArticles(
    outcomes.map((outcome) => outcome.articles),
    query.sort,
    query.pageSize,
  );

  const totals = compact(outcomes.map((outcome) => outcome.total));

  return {
    items,
    page: query.page,
    pageSize: query.pageSize,
    hasMore: outcomes.some((outcome) => outcome.hasMore),
    total: hasResidualFilters(query) || totals.length === 0
      ? null
      : totals.reduce((sum, total) => sum + total, 0),
    providers: outcomes.map((outcome) => outcome.status),
    facets: buildFacets(items),
    cached: false,
  };
}

async function callProvider(
  provider: NewsProvider,
  query: ArticleQuery,
  providerQuery: ProviderQuery,
  signal: AbortSignal,
): Promise<ProviderOutcome> {
  const base = { id: provider.id, label: provider.label } as const;

  const cooldownUntil = rateLimitedUntil.get(provider.id) ?? 0;
  if (Date.now() < cooldownUntil) {
    const seconds = Math.ceil((cooldownUntil - Date.now()) / 1000);
    return {
      status: {
        ...base,
        ok: false,
        count: 0,
        error: `${provider.label} hit its rate limit — retrying in ${seconds}s`,
      },
      articles: [],
      hasMore: false,
      total: null,
    };
  }

  try {
    const result = await provider.fetchArticles(providerQuery, signal);
    rateLimitedUntil.delete(provider.id);
    const articles = result.articles.filter(buildResidualFilter(query, provider.capabilities));

    return {
      status: { ...base, ok: true, count: articles.length, error: null },
      articles,
      hasMore: result.hasMore,
      total: result.total,
    };
  } catch (cause) {
    if (cause instanceof UpstreamError && cause.status === 429) {
      rateLimitedUntil.set(provider.id, Date.now() + RATE_LIMIT_COOLDOWN_MS);
    }

    return {
      status: { ...base, ok: false, count: 0, error: toErrorMessage(cause, provider.label) },
      articles: [],
      hasMore: false,
      total: null,
    };
  }
}

const MAX_PROVIDER_PAGE_SIZE = 50;
const BASE_OVERFETCH = 1.4;
const RESIDUAL_OVERFETCH = 4;

function toProviderQuery(query: ArticleQuery, providerCount: number): ProviderQuery {
  const overfetch = hasResidualFilters(query) ? RESIDUAL_OVERFETCH : BASE_OVERFETCH;

  return {
    q: query.q,
    from: query.from,
    to: query.to,
    categories: query.categories,
    sort: query.sort,
    page: query.page,
    pageSize: clamp(
      Math.ceil((query.pageSize / providerCount) * overfetch),
      5,
      MAX_PROVIDER_PAGE_SIZE,
    ),
  };
}

function hasResidualFilters(query: ArticleQuery): boolean {
  return query.authors.length > 0 || query.sources.length > 0;
}

function toErrorMessage(cause: unknown, label: string): string {
  if (cause instanceof UpstreamError) return cause.message;
  if (cause instanceof Error && cause.name === 'AbortError') return `${label} request was cancelled`;
  return `${label} is temporarily unavailable`;
}

function emptyResponse(query: ArticleQuery, providers: ProviderStatus[]): ArticlesResponse {
  return {
    items: [],
    page: query.page,
    pageSize: query.pageSize,
    hasMore: false,
    total: 0,
    providers,
    facets: { sources: [], authors: [], categories: [] },
    cached: false,
  };
}
