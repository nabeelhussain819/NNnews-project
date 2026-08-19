import type { CategoryId, ProviderId } from './article';

export type SortOrder = 'newest' | 'oldest' | 'relevance';
export type ArticleQuery = {
  q: string;
  from: string | null;
  to: string | null;
  categories: CategoryId[];
  sources: string[];
  authors: string[];
  providers: ProviderId[];
  sort: SortOrder;
  page: number;
  pageSize: number;
};

export type UserPreferences = {
  providers: ProviderId[];
  categories: CategoryId[];
  sources: string[];
  authors: string[];
};

