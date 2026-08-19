import type { MetaResponse } from '@/types/api';

import { CATEGORIES } from '@/lib/providers/taxonomy';
import { CURATED_SOURCES } from '@/lib/providers/sources';
import { describeProviders } from '@/lib/providers/registry';
import { jsonResponse } from '@/lib/server/response';

export function GET(request: Request): Response {
  const payload: MetaResponse = {
    providers: describeProviders(),
    categories: CATEGORIES.map((category) => ({ ...category })),
    sources: CURATED_SOURCES.map((source) => ({ ...source })),
  };

  return jsonResponse(payload, request, {
    headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
  });
}
