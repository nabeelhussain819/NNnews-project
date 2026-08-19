import type { Article } from '@/types/article';
import type { ArticleQuery } from '@/types/filters';

import { DEFAULT_QUERY } from '@/lib/query/schema';
import { diversify } from '@/lib/utils/array';

export const HERO_SIZE = 5;
export const BREAKING_SIZE = 8;

export const HEADLINES_QUERY: ArticleQuery = {
  ...DEFAULT_QUERY,
  sort: 'newest',
  pageSize: 30,
};

const bySource = (article: Article) => article.source.id;

export function selectHero(articles: readonly Article[]): Article[] {
  const illustrated = articles.filter((article) => article.imageUrl !== null);
  const spread = diversify(illustrated, bySource, HERO_SIZE);
  return spread.length === HERO_SIZE ? spread : illustrated.slice(0, HERO_SIZE);
}

export function selectBreaking(articles: readonly Article[]): Article[] {
  return diversify(articles, bySource, BREAKING_SIZE);
}

export function selectTopStories(
  articles: readonly Article[],
  hero: readonly Article[],
): Article[] {
  const used = new Set(hero.map((article) => article.id));
  const remaining = articles.filter((article) => !used.has(article.id));
  return diversify(remaining, bySource, remaining.length);
}

export function heroImageUrls(hero: readonly Article[]): string[] {
  return hero
    .map((article) => article.imageUrl)
    .filter((url): url is string => url !== null);
}

export function uniqueOrigins(urls: readonly string[], limit: number): string[] {
  const origins: string[] = [];
  for (const url of urls) {
    try {
      const { origin } = new URL(url);
      if (!origins.includes(origin)) origins.push(origin);
      if (origins.length >= limit) break;
    } catch {
      continue;
    }
  }
  return origins;
}
