import type { NextRequest } from 'next/server';

import type { ApiError } from '@/types/api';

import { getArticles } from '@/lib/server/articles-service';
import { httpCacheSeconds } from '@/lib/server/env';
import { jsonResponse } from '@/lib/server/response';
import { parseArticleQuery } from '@/lib/query/schema';

export async function GET(request: NextRequest): Promise<Response> {
  const query = parseArticleQuery(request.nextUrl.searchParams);

  try {
    const payload = await getArticles(query, request.signal);

    return jsonResponse(payload, request, {
      headers: {
        'Cache-Control': `public, s-maxage=${httpCacheSeconds.maxAge}, stale-while-revalidate=${httpCacheSeconds.staleWhileRevalidate}`,
      },
    });
  } catch (cause) {
    if (request.signal.aborted) {
      return new Response(null, { status: 499 });
    }

    console.error('[api/articles] request failed', cause);

    const body: ApiError = {
      error: 'aggregation_failed',
      message: 'Could not load articles right now. Please try again.',
    };
    return Response.json(body, { status: 502 });
  }
}
