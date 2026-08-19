import 'server-only';

export type CacheEntry<T> = {
  value: T;
  expiresAt: number;
  discardAt: number;
};

export type CacheStore<T> = {
  get(key: string): CacheEntry<T> | undefined;
  set(key: string, entry: CacheEntry<T>): void;
  delete(key: string): void;
};

export function createMemoryStore<T>(maxEntries: number): CacheStore<T> {
  const map = new Map<string, CacheEntry<T>>();

  return {
    get(key) {
      const entry = map.get(key);
      if (!entry) return undefined;
      map.delete(key);
      map.set(key, entry);
      return entry;
    },
    set(key, entry) {
      map.delete(key);
      map.set(key, entry);
      while (map.size > maxEntries) {
        const oldest = map.keys().next();
        if (oldest.done) break;
        map.delete(oldest.value);
      }
    },
    delete(key) {
      map.delete(key);
    },
  };
}

export type CacheLifetime = {
  ttlMs: number;
  staleWhileRevalidateMs: number;
};

export type CacheOptions<T> = {
  lifetime: CacheLifetime | ((value: T) => CacheLifetime);
  store: CacheStore<T>;
};

export type CacheResult<T> = {
  value: T;
  cached: boolean;
};

export type Cache<T> = {
  resolve(key: string, load: () => Promise<T>): Promise<CacheResult<T>>;
};

export function createCache<T>({ lifetime, store }: CacheOptions<T>): Cache<T> {
  const inFlight = new Map<string, Promise<T>>();

  function load(key: string, loader: () => Promise<T>): Promise<T> {
    const existing = inFlight.get(key);
    if (existing) return existing;

    const promise = loader()
      .then((value) => {
        const { ttlMs, staleWhileRevalidateMs } =
          typeof lifetime === 'function' ? lifetime(value) : lifetime;

        if (ttlMs > 0) {
          const now = Date.now();
          store.set(key, {
            value,
            expiresAt: now + ttlMs,
            discardAt: now + ttlMs + staleWhileRevalidateMs,
          });
        } else {
          store.delete(key);
        }
        return value;
      })
      .finally(() => {
        inFlight.delete(key);
      });

    inFlight.set(key, promise);
    return promise;
  }

  return {
    async resolve(key, loader) {
      const entry = store.get(key);
      const now = Date.now();

      if (entry && now < entry.expiresAt) {
        return { value: entry.value, cached: true };
      }

      if (entry && now < entry.discardAt) {
        void load(key, loader).catch(() => undefined);
        return { value: entry.value, cached: true };
      }

      return { value: await load(key, loader), cached: false };
    },
  };
}
