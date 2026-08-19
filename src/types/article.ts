export type ProviderId = 'guardian' | 'nyt' | 'newsapi';

export type CategoryId =
  | 'general'
  | 'world'
  | 'business'
  | 'technology'
  | 'science'
  | 'health'
  | 'sports'
  | 'entertainment'
  | 'politics';

export type ArticleSource = {
  id: string;
  name: string;
};

export type Article = {
  id: string;
  title: string;
  description: string | null;
  url: string;
  imageUrl: string | null;
  publishedAt: string;
  author: string | null;
  category: CategoryId | null;
  categoryLabel: string | null;
  source: ArticleSource;
  providerId: ProviderId;
};

export type Facet = {
  value: string;
  label: string;
  count: number;
};

export type ArticleFacets = {
  sources: Facet[];
  authors: Facet[];
  categories: Facet[];
};
