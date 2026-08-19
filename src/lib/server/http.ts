import 'server-only';

import { compact } from '@/lib/utils/array';

export class UpstreamError extends Error {
  readonly status: number;

  constructor(message: string, status: number, options?: ErrorOptions) {
    super(message, options);
    this.name = 'UpstreamError';
    this.status = status;
  }
}

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

export function buildUrl(base: string, params: QueryParams): string {
  const url = new URL(base);
  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined || value === '') continue;
    url.searchParams.set(key, String(value));
  }
  return url.toString();
}

type FetchJsonOptions = {
  signal: AbortSignal;
  timeoutMs: number;
  headers?: Record<string, string>;
  label: string;
};

export async function fetchJson<T = unknown>(
  url: string,
  { signal, timeoutMs, headers, label }: FetchJsonOptions,
): Promise<T> {
  const timeout = AbortSignal.timeout(timeoutMs);
  const combined = AbortSignal.any([signal, timeout]);

  let response: Response;
  try {
    response = await fetch(url, {
      signal: combined,
      headers: { accept: 'application/json', ...headers },
      cache: 'no-store',
    });
  } catch (cause) {
    if (timeout.aborted) {
      throw new UpstreamError(`${label} timed out after ${timeoutMs}ms`, 504);
    }
    if (signal.aborted) {
      throw cause;
    }
    throw new UpstreamError(`${label} is unreachable`, 502, { cause });
  }

  if (!response.ok) {
    throw new UpstreamError(
      compact([`${label} responded with ${response.status}`, describeStatus(response.status)]).join(' — '),
      response.status,
    );
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new UpstreamError(`${label} returned a malformed response`, 502);
  }
}

function describeStatus(status: number): string | null {
  if (status === 401 || status === 403) return 'check the API key';
  if (status === 429) return 'rate limit reached';
  if (status >= 500) return 'upstream outage';
  return null;
}
