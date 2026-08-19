import type { Article, ArticleSource, ProviderId } from '@/types/article';

import { toIsoTimestamp } from '@/lib/utils/date';
import { collapseWhitespace, normaliseByline, stableHash, stripHtml, truncate } from '@/lib/utils/string';
import { toCategoryId } from './taxonomy';

const MAX_DESCRIPTION_LENGTH = 260;

export type RawArticleInput = {
  providerId: ProviderId;
  title: string | null;
  description: string | null;
  url: string | null;
  imageUrl: string | null;
  publishedAt: unknown;
  author: string | null;
  sectionName: string | null;
  source: ArticleSource;
};

function createArticle(input: RawArticleInput): Article | null {
  const title = input.title ? collapseWhitespace(stripHtml(input.title)) : '';
  const url = input.url?.trim() ?? '';
  const publishedAt = toIsoTimestamp(input.publishedAt);

  if (title.length === 0 || url.length === 0 || publishedAt === null) return null;

  const description = input.description ? stripHtml(input.description) : '';

  return {
    id: `${input.providerId}:${stableHash(url)}`,
    title,
    description: description.length > 0 ? truncate(description, MAX_DESCRIPTION_LENGTH) : null,
    url,
    imageUrl: input.imageUrl?.trim() || null,
    publishedAt,
    author: input.author ? normaliseByline(input.author) || null : null,
    category: toCategoryId(input.sectionName),
    categoryLabel: input.sectionName ? collapseWhitespace(input.sectionName) : null,
    source: input.source,
    providerId: input.providerId,
  };
}

export function createArticles<T>(
  rows: readonly T[],
  map: (row: T) => RawArticleInput,
): Article[] {
  const articles: Article[] = [];
  for (const row of rows) {
    const article = createArticle(map(row));
    if (article) articles.push(article);
  }
  return articles;
}
