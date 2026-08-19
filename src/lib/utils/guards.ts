export type UnknownRecord = Record<string, unknown>;

export function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function getPath(value: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (isRecord(acc)) return acc[key];
    if (Array.isArray(acc)) return acc[Number(key)];
    return undefined;
  }, value);
}

export function asString(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return fallback;
}

export function asOptionalString(value: unknown): string | null {
  const text = asString(value).trim();
  return text.length > 0 ? text : null;
}

export function asNumber(value: unknown, fallback: number): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function asArray<T = unknown>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function asEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  const text = asString(value);
  return (allowed as readonly string[]).includes(text) ? (text as T) : fallback;
}

export function filterEnum<T extends string>(
  values: readonly string[],
  allowed: readonly T[],
): T[] {
  const permitted = new Set<string>(allowed);
  return values.filter((value): value is T => permitted.has(value));
}
