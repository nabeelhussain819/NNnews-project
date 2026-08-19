import 'server-only';

import type { CategoryId } from '@/types/article';
import type { NewsProvider, ProviderQuery, ProviderResult } from './types';

import { env } from '@/lib/server/env';
import { buildUrl, fetchJson } from '@/lib/server/http';
import { asArray, asNumber, asOptionalString, getPath } from '@/lib/utils/guards';
import { endOfDayIso, startOfDayIso } from '@/lib/utils/date';
import { slugify } from '@/lib/utils/string';
import { createArticles } from './normalise';

const EVERYTHING_ENDPOINT = 'https://newsapi.org/v2/everything';
const HEADLINES_ENDPOINT = 'https://newsapi.org/v2/top-headlines';
const PROVIDER_ID = 'newsapi' as const;

const MAX_RESULT_WINDOW = 100;

const CATEGORY_MAP: Partial<Record<CategoryId, string>> = {
  general: 'general',
  business: 'business',
  technology: 'technology',
  science: 'science',
  health: 'health',
  sports: 'sports',
  entertainment: 'entertainment',
};

const SORT_MAP = {
  newest: 'publishedAt',
  oldest: 'publishedAt',
  relevance: 'relevancy',
} as const;

export const newsApiProvider: NewsProvider = {
  id: PROVIDER_ID,
  label: 'BBC News',
  homepage: 'https://www.bbc.co.uk/news',
  categories: Object.keys(CATEGORY_MAP) as CategoryId[],
  capabilities: { keyword: true, dateRange: true, category: true, author: false, pageSize: true },

  isConfigured() {
    return env.newsApiKey.length > 0;
  },

  async fetchArticles(query: ProviderQuery, signal: AbortSignal): Promise<ProviderResult> {
    const request = buildRequest(query);
    if (!request) return { articles: [], hasMore: false, total: 0 };

    const payload = await fetchJson(request.url, {
      signal,
      timeoutMs: env.upstreamTimeoutMs,
      headers: { 'X-Api-Key': env.newsApiKey },
      label: 'NewsAPI',
    });

    const rows = asArray(getPath(payload, 'articles'));

    const articles = createArticles(rows, (row) => {
      const sourceName = asOptionalString(getPath(row, 'source.name')) ?? 'NewsAPI';
      return {
        providerId: PROVIDER_ID,
        title: asOptionalString(getPath(row, 'title')),
        description: asOptionalString(getPath(row, 'description')),
        url: asOptionalString(getPath(row, 'url')),
        imageUrl: asOptionalString(getPath(row, 'urlToImage')),
        publishedAt: getPath(row, 'publishedAt'),
        author: asOptionalString(getPath(row, 'author')),
        sectionName: request.sectionName,
        source: {
          id: asOptionalString(getPath(row, 'source.id')) ?? slugify(sourceName),
          name: sourceName,
        },
      };
    });

    const total = Math.min(asNumber(getPath(payload, 'totalResults'), articles.length), MAX_RESULT_WINDOW);

    return {
      articles,
      hasMore: query.page * query.pageSize < total,
      total,
    };
  },
};

type NewsApiRequest = { url: string; sectionName: string | null };

function buildRequest(query: ProviderQuery): NewsApiRequest | null {
  if (query.page * query.pageSize > MAX_RESULT_WINDOW) return null;

  const terms = query.categories.map((id) => CATEGORY_MAP[id] ?? id);
  const category = terms[0];

  const shared = {
    pageSize: query.pageSize,
    page: query.page,
    sources: env.newsApiSources,
  };

  const keyword = query.q.trim();
  const categoryGroup = terms.length > 0 ? `(${terms.join(' OR ')})` : '';
  const keywords = [keyword ? `(${keyword})` : '', categoryGroup].filter(Boolean).join(' AND ');

  if (keywords.length > 0) {
    return {
      url: buildUrl(EVERYTHING_ENDPOINT, {
        ...shared,
        q: keywords,
        from: query.from ? startOfDayIso(query.from) : undefined,
        to: query.to ? endOfDayIso(query.to) : undefined,
        sortBy: SORT_MAP[query.sort],
      }),
      sectionName: terms.length === 1 ? (category ?? null) : null,
    };
  }

  return {
    url: buildUrl(HEADLINES_ENDPOINT, shared),
    sectionName: null,
  };
}
