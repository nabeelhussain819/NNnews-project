import type { Article, ArticleFacets, Facet } from '@/types/article';
import type { ArticleQuery, SortOrder } from '@/types/filters';
import type { ProviderCapabilities } from '@/lib/providers/types';

import { categoryLabel } from '@/lib/providers/taxonomy';
import { countBy, interleave, sortBy, uniqueBy } from '@/lib/utils/array';
import { dedupeKey } from '@/lib/utils/string';

export type Predicate<T> = (item: T) => boolean;

function matchesAll<T>(predicates: readonly Predicate<T>[]): Predicate<T> {
  return (item) => predicates.every((predicate) => predicate(item));
}

export function buildResidualFilter(
  query: ArticleQuery,
  capabilities: ProviderCapabilities,
): Predicate<Article> {
  const predicates: Predicate<Article>[] = [];

  if (query.from) {
    const lowerBound = Date.parse(`${query.from}T00:00:00Z`);
    predicates.push((article) => Date.parse(article.publishedAt) >= lowerBound);
  }

  if (query.to) {
    const upperBound = Date.parse(`${query.to}T23:59:59Z`);
    predicates.push((article) => Date.parse(article.publishedAt) <= upperBound);
  }
  if (query.sources.length > 0) {
    const wanted = new Set(query.sources);
    predicates.push((article) => wanted.has(article.source.id));
  }

  if (query.authors.length > 0) {
    const wanted = query.authors.map((author) => author.toLowerCase());
    predicates.push((article) => {
      const author = article.author?.toLowerCase();
      return author !== undefined && author !== null && wanted.some((name) => author.includes(name));
    });
  }

  if (query.categories.length > 0 && !capabilities.category) {
    const wanted = new Set(query.categories);
    predicates.push((article) => article.category !== null && wanted.has(article.category));
  }

  return matchesAll(predicates);
}

const SORTERS: Record<SortOrder, (articles: readonly Article[]) => Article[]> = {
  newest: (articles) => sortBy(articles, (article) => article.publishedAt, 'desc'),
  oldest: (articles) => sortBy(articles, (article) => article.publishedAt, 'asc'),
  relevance: (articles) => [...articles],
};

function sortArticles(articles: readonly Article[], sort: SortOrder): Article[] {
  return SORTERS[sort](articles);
}

export function mergeArticles(
  lists: readonly Article[][],
  sort: SortOrder,
  limit: number,
): Article[] {
  const blended = interleave(lists);
  const deduped = uniqueBy(blended, (article) => dedupeKey(article.title, article.url));
  return sortArticles(deduped.slice(0, limit), sort);
}

const MAX_FACET_VALUES = 25;

function toFacets(counts: Map<string, number>, labelOf: (value: string) => string): Facet[] {
  const facets = [...counts].map(([value, count]) => ({ value, label: labelOf(value), count }));
  return sortBy(facets, (facet) => facet.count, 'desc').slice(0, MAX_FACET_VALUES);
}

export function buildFacets(articles: readonly Article[]): ArticleFacets {
  const sourceNames = new Map(articles.map((article) => [article.source.id, article.source.name]));

  return {
    sources: toFacets(
      countBy(articles, (article) => article.source.id),
      (value) => sourceNames.get(value) ?? value,
    ),
    authors: toFacets(
      countBy(articles, (article) => article.author),
      (value) => value,
    ),
    categories: toFacets(
      countBy(articles, (article) => article.category),
      (value) => categoryLabel(value),
    ),
  };
}
