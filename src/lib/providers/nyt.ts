import 'server-only';

import type { CategoryId } from '@/types/article';
import type { NewsProvider, ProviderQuery, ProviderResult } from './types';

import { env } from '@/lib/server/env';
import { buildUrl, fetchJson } from '@/lib/server/http';
import { asArray, asNumber, asOptionalString, getPath, isRecord } from '@/lib/utils/guards';
import { toCompactDate } from '@/lib/utils/date';
import { createArticles } from './normalise';

const ENDPOINT = 'https://api.nytimes.com/svc/search/v2/articlesearch.json';
const PROVIDER_ID = 'nyt' as const;
const SOURCE = { id: 'the-new-york-times', name: 'The New York Times' } as const;

const FIXED_PAGE_SIZE = 10;
const MAX_PAGE_INDEX = 99;

const SECTIONS: Partial<Record<CategoryId, string[]>> = {
  world: ['World'],
  politics: ['U.S.', 'Politics'],
  business: ['Business Day', 'Business', 'Real Estate'],
  technology: ['Technology'],
  science: ['Science', 'Climate'],
  health: ['Health', 'Well', 'Food'],
  sports: ['Sports'],
  entertainment: ['Arts', 'Movies', 'Theater', 'Books', 'Style', 'Fashion'],
};

const SORT_MAP = {
  newest: 'newest',
  oldest: 'oldest',
  relevance: 'relevance',
} as const;

export const nytProvider: NewsProvider = {
  id: PROVIDER_ID,
  label: 'The New York Times',
  homepage: 'https://www.nytimes.com',
  categories: Object.keys(SECTIONS) as CategoryId[],
  capabilities: { keyword: true, dateRange: true, category: true, author: false, pageSize: false },

  isConfigured() {
    return env.nytApiKey.length > 0;
  },

  async fetchArticles(query: ProviderQuery, signal: AbortSignal): Promise<ProviderResult> {
    const pageIndex = Math.min(query.page - 1, MAX_PAGE_INDEX);

    const url = buildUrl(ENDPOINT, {
      'api-key': env.nytApiKey,
      q: toKeywords(query),
      begin_date: toCompactDate(query.from),
      end_date: toCompactDate(query.to),
      sort: SORT_MAP[query.sort],
      page: pageIndex,
    });

    const payload = await fetchJson(url, {
      signal,
      timeoutMs: env.upstreamTimeoutMs,
      label: 'The New York Times',
    });

    const response = isRecord(payload) ? payload.response : undefined;
    const docs = asArray(getPath(response, 'docs'));

    const articles = createArticles(docs, (row) => ({
      providerId: PROVIDER_ID,
      title: asOptionalString(getPath(row, 'headline.main')),
      description:
        asOptionalString(getPath(row, 'abstract')) ?? asOptionalString(getPath(row, 'snippet')),
      url: asOptionalString(getPath(row, 'web_url')),
      imageUrl: toImageUrl(row),
      publishedAt: getPath(row, 'pub_date'),
      author: asOptionalString(getPath(row, 'byline.original')),
      sectionName:
        asOptionalString(getPath(row, 'section_name')) ?? asOptionalString(getPath(row, 'news_desk')),
      source: SOURCE,
    }));

    const hits = asNumber(getPath(response, 'meta.hits'), articles.length);

    return {
      articles,
      hasMore: pageIndex < MAX_PAGE_INDEX && (pageIndex + 1) * FIXED_PAGE_SIZE < hits,
      total: hits,
    };
  },
};

function toKeywords(query: ProviderQuery): string | undefined {
  const terms = query.categories.flatMap((category) => SECTIONS[category] ?? []);
  const parts: string[] = [];

  const keyword = query.q.trim();
  if (keyword.length > 0) parts.push(`(${keyword})`);
  if (terms.length > 0) parts.push(`(${terms.map((term) => `"${term}"`).join(' OR ')})`);

  return parts.length > 0 ? parts.join(' AND ') : undefined;
}

function toImageUrl(row: unknown): string | null {
  const multimedia = getPath(row, 'multimedia');

  const direct =
    asOptionalString(getPath(multimedia, 'default.url')) ??
    asOptionalString(getPath(multimedia, 'thumbnail.url'));
  if (direct) return absolutise(direct);

  const crop = asArray(multimedia).find((item) => asOptionalString(getPath(item, 'url')) !== null);
  const url = asOptionalString(getPath(crop, 'url'));
  return url ? absolutise(url) : null;
}

function absolutise(url: string): string {
  return url.startsWith('http') ? url : `https://www.nytimes.com/${url.replace(/^\//, '')}`;
}
