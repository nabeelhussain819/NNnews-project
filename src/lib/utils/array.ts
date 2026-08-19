export function compact<T>(values: readonly (T | null | undefined)[]): T[] {
  return values.filter((value): value is T => value !== null && value !== undefined);
}

export function unique<T>(values: readonly T[]): T[] {
  return [...new Set(values)];
}

export function uniqueBy<T, K>(values: readonly T[], keyOf: (item: T) => K): T[] {
  const seen = new Set<K>();
  const result: T[] = [];
  for (const item of values) {
    const key = keyOf(item);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }
  return result;
}

export function toggle<T>(values: readonly T[], value: T): T[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

export function countBy<T>(values: readonly T[], keyOf: (item: T) => string | null): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of values) {
    const key = keyOf(item);
    if (key === null) continue;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

export function sortBy<T>(
  values: readonly T[],
  keyOf: (item: T) => number | string,
  direction: 'asc' | 'desc' = 'asc',
): T[] {
  const factor = direction === 'asc' ? 1 : -1;
  return [...values].sort((a, b) => {
    const left = keyOf(a);
    const right = keyOf(b);
    if (left < right) return -1 * factor;
    if (left > right) return 1 * factor;
    return 0;
  });
}

function groupBy<T, K>(values: readonly T[], keyOf: (item: T) => K): Map<K, T[]> {
  const groups = new Map<K, T[]>();
  for (const item of values) {
    const key = keyOf(item);
    const bucket = groups.get(key);
    if (bucket) bucket.push(item);
    else groups.set(key, [item]);
  }
  return groups;
}

export function limitPerGroup<T, K>(
  values: readonly T[],
  keyOf: (item: T) => K,
  perGroup: number,
): T[] {
  const seen = new Map<K, number>();
  const result: T[] = [];

  for (const item of values) {
    const key = keyOf(item);
    const taken = seen.get(key) ?? 0;
    if (taken >= perGroup) continue;
    seen.set(key, taken + 1);
    result.push(item);
  }
  return result;
}

export function diversify<T, K>(values: readonly T[], keyOf: (item: T) => K, limit: number): T[] {
  const groups = [...groupBy(values, keyOf).values()];
  return interleave(groups).slice(0, limit);
}

export function interleave<T>(lists: readonly (readonly T[])[]): T[] {
  const longest = Math.max(0, ...lists.map((list) => list.length));
  const result: T[] = [];
  for (let index = 0; index < longest; index += 1) {
    for (const list of lists) {
      const item = list[index];
      if (item !== undefined) result.push(item);
    }
  }
  return result;
}
