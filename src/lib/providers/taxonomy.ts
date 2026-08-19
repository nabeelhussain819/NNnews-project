import type { CategoryId } from '@/types/article';

export const CATEGORIES: readonly { id: CategoryId; label: string }[] = [
  { id: 'general', label: 'Top stories' },
  { id: 'world', label: 'World' },
  { id: 'politics', label: 'Politics' },
  { id: 'business', label: 'Business' },
  { id: 'technology', label: 'Technology' },
  { id: 'science', label: 'Science' },
  { id: 'health', label: 'Health' },
  { id: 'sports', label: 'Sport' },
  { id: 'entertainment', label: 'Culture' },
] as const;

export const CATEGORY_IDS: readonly CategoryId[] = CATEGORIES.map((category) => category.id);

const CATEGORY_LABELS = new Map<string, string>(
  CATEGORIES.map((category) => [category.id, category.label]),
);

export function categoryLabel(id: CategoryId | string): string {
  return CATEGORY_LABELS.get(id) ?? id;
}

const CATEGORY_KEYWORDS: readonly [CategoryId, readonly string[]][] = [
  ['technology', ['technology', 'tech', 'personal tech', 'gadget', 'software', 'ai']],
  ['science', ['science', 'environment', 'climate', 'space']],
  ['health', ['health', 'well', 'medicine', 'wellness', 'food']],
  ['sports', ['sport', 'sports', 'football', 'soccer', 'athletic']],
  ['entertainment', ['culture', 'entertainment', 'arts', 'movies', 'music', 'books', 'theater', 'style', 'fashion', 'television', 'film', 'games']],
  ['business', ['business', 'money', 'economy', 'markets', 'finance', 'dealbook', 'real estate']],
  ['politics', ['politics', 'us politics', 'washington', 'election', 'upshot']],
  ['world', ['world', 'international', 'global', 'foreign', 'europe', 'asia', 'africa', 'americas', 'middle east']],
];

export function toCategoryId(raw: string | null): CategoryId | null {
  if (!raw) return null;
  const needle = raw.toLowerCase();

  for (const [id, keywords] of CATEGORY_KEYWORDS) {
    if (keywords.some((keyword) => needle.includes(keyword))) return id;
  }
  return null;
}
