import 'server-only';

function readInt(name: string, fallback: number): number {
  const parsed = Number(process.env[name]);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function readKey(name: string): string {
  return (process.env[name] ?? '').trim();
}

export const env = {
  guardianApiKey: readKey('GUARDIAN_API_KEY'),
  nytApiKey: readKey('NYT_API_KEY'),
  newsApiKey: readKey('NEWS_API_KEY'),
  newsApiSources: readKey('NEWS_API_SOURCES') || 'bbc-news',

  cacheTtlMs: readInt('CACHE_TTL_SECONDS', 300) * 1000,
  cacheStaleWhileRevalidateMs: readInt('CACHE_STALE_WHILE_REVALIDATE_SECONDS', 600) * 1000,
  cacheMaxEntries: readInt('CACHE_MAX_ENTRIES', 500),
  upstreamTimeoutMs: readInt('UPSTREAM_TIMEOUT_MS', 8_000),
} as const;

export const httpCacheSeconds = {
  maxAge: Math.round(env.cacheTtlMs / 1000),
  staleWhileRevalidate: Math.round(env.cacheStaleWhileRevalidateMs / 1000),
} as const;
