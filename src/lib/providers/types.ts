import type { Article, CategoryId, ProviderId } from '@/types/article';
import type { SortOrder } from '@/types/filters';

export type ProviderCapabilities = {
  keyword: boolean;
  dateRange: boolean;
  category: boolean;
  author: boolean;
  pageSize: boolean;
};

export type ProviderQuery = {
  q: string;
  from: string | null;
  to: string | null;
  categories: CategoryId[];
  sort: SortOrder;
  page: number;
  pageSize: number;
};

export type ProviderResult = {
  articles: Article[];
  hasMore: boolean;
  total: number | null;
};

export type NewsProvider = {
  readonly id: ProviderId;
  readonly label: string;
  readonly homepage: string;
  readonly capabilities: ProviderCapabilities;
  readonly categories: readonly CategoryId[];
  isConfigured(): boolean;
  fetchArticles(query: ProviderQuery, signal: AbortSignal): Promise<ProviderResult>;
};
