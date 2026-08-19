import type { Article, ArticleFacets, CategoryId, ProviderId } from './article';

export type Page<T> = {
  items: T[];
  page: number;
  pageSize: number;
  hasMore: boolean;
  total: number | null;
};

export type ProviderStatus = {
  id: ProviderId;
  label: string;
  ok: boolean;
  count: number;
  error: string | null;
};

export type ArticlesResponse = Page<Article> & {
  providers: ProviderStatus[];
  facets: ArticleFacets;
  cached: boolean;
};

export type ProviderInfo = {
  id: ProviderId;
  label: string;
  homepage: string;
  configured: boolean;
  categories: CategoryId[];
};

export type MetaResponse = {
  providers: ProviderInfo[];
  categories: { id: CategoryId; label: string }[];
  sources: { id: string; name: string; providerId: ProviderId }[];
};

export type ApiError = {
  error: string;
  message: string;
};
