import type { CategoryId, ProviderId } from "@/types/article";
import type { ArticleQuery, SortOrder } from "@/types/filters";

import { CATEGORY_IDS } from "@/lib/providers/taxonomy";
import { sortBy, unique } from "@/lib/utils/array";
import { asEnum, clamp, filterEnum } from "@/lib/utils/guards";
import { isIsoDate } from "@/lib/utils/date";
import { stableHash } from "@/lib/utils/string";

export const PROVIDER_IDS: readonly ProviderId[] = [
  "guardian",
  "nyt",
  "newsapi",
];
export const SORT_ORDERS: readonly SortOrder[] = [
  "newest",
  "oldest",
  "relevance",
];

export const PAGE_SIZE_MIN = 6;
export const PAGE_SIZE_MAX = 48;
export const DEFAULT_PAGE_SIZE = 18;

export const DEFAULT_QUERY: ArticleQuery = {
  q: "",
  from: null,
  to: null,
  categories: [],
  sources: [],
  authors: [],
  providers: [],
  sort: "newest",
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
};

export type ParamsLike = {
  get(name: string): string | null;
};

function readList(params: ParamsLike, key: string): string[] {
  const raw = params.get(key);
  if (!raw) return [];
  return unique(
    raw
      .split(",")
      .map((value) => value.trim())
      .filter((value) => value.length > 0),
  );
}

function readDate(params: ParamsLike, key: string): string | null {
  const raw = params.get(key)?.trim() ?? "";
  return isIsoDate(raw) ? raw : null;
}

export function parseArticleQuery(params: ParamsLike): ArticleQuery {
  const from = readDate(params, "from");
  const to = readDate(params, "to");

  return {
    q: (params.get("q") ?? "").trim().slice(0, 200),
    from: from && to && from > to ? to : from,
    to: from && to && from > to ? from : to,
    categories: filterEnum<CategoryId>(
      readList(params, "categories"),
      CATEGORY_IDS,
    ),
    sources: readList(params, "sources"),
    authors: readList(params, "authors"),
    providers: filterEnum<ProviderId>(
      readList(params, "providers"),
      PROVIDER_IDS,
    ),
    sort: asEnum(params.get("sort"), SORT_ORDERS, DEFAULT_QUERY.sort),
    page: Math.max(1, Math.trunc(Number(params.get("page")) || 1)),
    pageSize: clamp(
      Math.trunc(Number(params.get("pageSize")) || DEFAULT_PAGE_SIZE),
      PAGE_SIZE_MIN,
      PAGE_SIZE_MAX,
    ),
  };
}

export function serialiseArticleQuery(query: ArticleQuery): URLSearchParams {
  const params = new URLSearchParams();
  const setList = (key: string, values: readonly string[]) => {
    if (values.length > 0) params.set(key, [...values].sort().join(","));
  };

  if (query.q) params.set("q", query.q);
  if (query.from) params.set("from", query.from);
  if (query.to) params.set("to", query.to);
  setList("categories", query.categories);
  setList("sources", query.sources);
  setList("authors", query.authors);
  setList("providers", query.providers);
  if (query.sort !== DEFAULT_QUERY.sort) params.set("sort", query.sort);
  if (query.page !== DEFAULT_QUERY.page) params.set("page", String(query.page));
  if (query.pageSize !== DEFAULT_QUERY.pageSize)
    params.set("pageSize", String(query.pageSize));

  return params;
}

export function queryCacheKey(query: ArticleQuery): string {
  const canonical = JSON.stringify([
    query.q.trim().toLowerCase(),
    query.from,
    query.to,
    sortBy(query.categories, (value) => value),
    sortBy(query.sources, (value) => value),
    sortBy(query.authors, (value) => value.toLowerCase()),
    sortBy(query.providers, (value) => value),
    query.sort,
    query.page,
    query.pageSize,
  ]);
  return stableHash(canonical);
}

export function countActiveFilters(query: ArticleQuery): number {
  return (
    (query.q.trim() ? 1 : 0) +
    (query.from ? 1 : 0) +
    (query.to ? 1 : 0) +
    query.categories.length +
    query.sources.length +
    query.authors.length +
    query.providers.length
  );
}
