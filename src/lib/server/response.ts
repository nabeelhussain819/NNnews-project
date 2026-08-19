import 'server-only';

import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

const MIN_COMPRESS_BYTES = 1024;

const BROTLI_OPTIONS = {
  params: { [constants.BROTLI_PARAM_QUALITY]: 4 },
} as const;

export function jsonResponse(payload: unknown, request: Request, init: ResponseInit = {}): Response {
  const body = Buffer.from(JSON.stringify(payload), 'utf8');

  const headers = new Headers(init.headers);
  headers.set('content-type', 'application/json; charset=utf-8');
  headers.append('vary', 'accept-encoding');

  if (body.byteLength < MIN_COMPRESS_BYTES) {
    return new Response(body, { ...init, headers });
  }

  const accepted = request.headers.get('accept-encoding') ?? '';

  if (/\bbr\b/.test(accepted)) {
    headers.set('content-encoding', 'br');
    return new Response(brotliCompressSync(body, BROTLI_OPTIONS), { ...init, headers });
  }

  if (/\bgzip\b/.test(accepted)) {
    headers.set('content-encoding', 'gzip');
    return new Response(gzipSync(body), { ...init, headers });
  }

  return new Response(body, { ...init, headers });
}
