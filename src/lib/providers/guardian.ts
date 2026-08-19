import 'server-only';

import type { CategoryId } from '@/types/article';
import type { NewsProvider, ProviderQuery, ProviderResult } from './types';

import { env } from '@/lib/server/env';
import { buildUrl, fetchJson } from '@/lib/server/http';
import { asArray, asNumber, asOptionalString, getPath, isRecord } from '@/lib/utils/guards';
import { createArticles } from './normalise';

const ENDPOINT = 'https://content.guardianapis.com/search';
const PROVIDER_ID = 'guardian' as const;
const SOURCE = { id: 'the-guardian', name: 'The Guardian' } as const;

const SECTIONS: Partial<Record<CategoryId, string>> = {
  world: 'world',
  politics: 'politics',
  business: 'business',
  technology: 'technology',
  science: 'science',
  health: 'society',
  sports: 'sport',
  entertainment: 'culture',
};

const SORT_MAP = {
  newest: 'newest',
  oldest: 'oldest',
  relevance: 'relevance',
} as const;

export const guardianProvider: NewsProvider = {
  id: PROVIDER_ID,
  label: 'The Guardian',
  homepage: 'https://www.theguardian.com',
  categories: Object.keys(SECTIONS) as CategoryId[],
  capabilities: { keyword: true, dateRange: true, category: true, author: false, pageSize: true },

  isConfigured() {
    return env.guardianApiKey.length > 0;
  },

  async fetchArticles(query: ProviderQuery, signal: AbortSignal): Promise<ProviderResult> {
    const url = buildUrl(ENDPOINT, {
      'api-key': env.guardianApiKey,
      q: query.q || undefined,
      section: toSectionFilter(query.categories),
      'from-date': query.from,
      'to-date': query.to,
      'order-by': SORT_MAP[query.sort],
      page: query.page,
      'page-size': query.pageSize,
      'show-fields': 'trailText,thumbnail,byline',
      'show-tags': 'contributor',
    });

    const payload = await fetchJson(url, {
      signal,
      timeoutMs: env.upstreamTimeoutMs,
      label: 'The Guardian',
    });

    const response = isRecord(payload) ? payload.response : undefined;
    const results = asArray(getPath(response, 'results'));

    const articles = createArticles(results, (row) => ({
      providerId: PROVIDER_ID,
      title: asOptionalString(getPath(row, 'webTitle')),
      description: asOptionalString(getPath(row, 'fields.trailText')),
      url: asOptionalString(getPath(row, 'webUrl')),
      imageUrl: asOptionalString(getPath(row, 'fields.thumbnail')),
      publishedAt: getPath(row, 'webPublicationDate'),
      author: asOptionalString(getPath(row, 'fields.byline')) ?? contributorName(row),
      sectionName: asOptionalString(getPath(row, 'sectionName')),
      source: SOURCE,
    }));

    const currentPage = asNumber(getPath(response, 'currentPage'), query.page);
    const totalPages = asNumber(getPath(response, 'pages'), currentPage);

    return {
      articles,
      hasMore: currentPage < totalPages,
      total: asNumber(getPath(response, 'total'), articles.length),
    };
  },
};

function toSectionFilter(categories: readonly CategoryId[]): string | undefined {
  const sections = categories.map((category) => SECTIONS[category]).filter(Boolean);
  return sections.length > 0 ? sections.join('|') : undefined;
}

function contributorName(row: unknown): string | null {
  const contributor = asArray(getPath(row, 'tags')).find(
    (tag) => asOptionalString(getPath(tag, 'type')) === 'contributor',
  );
  return asOptionalString(getPath(contributor, 'webTitle'));
}
