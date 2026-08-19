'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const SYNC_EVENT = 'local-storage-sync';

type SyncDetail = {
  key: string;
  source: object;
};

function identityParse<T>(raw: unknown): T {
  return raw as T;
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  parse: (raw: unknown) => T = identityParse,
): [T, (update: T | ((current: T) => T)) => void, boolean] {
  const [value, setValue] = useState<T>(initialValue);
  const [hydrated, setHydrated] = useState(false);

  const configRef = useRef({ initialValue, parse });
  configRef.current = { initialValue, parse };

  const valueRef = useRef(value);
  valueRef.current = value;

  const instanceRef = useRef<object>({});

  const read = useCallback((): T => {
    const { initialValue: fallback, parse: parseValue } = configRef.current;
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : parseValue(JSON.parse(raw));
    } catch {
      return fallback;
    }
  }, [key]);

  useEffect(() => {
    setValue(read());
    setHydrated(true);
  }, [read]);

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key === key) setValue(read());
    }

    function onLocalSync(event: Event) {
      const detail = (event as CustomEvent<SyncDetail>).detail;
      if (detail?.key !== key || detail.source === instanceRef.current) return;
      setValue(read());
    }

    window.addEventListener('storage', onStorage);
    window.addEventListener(SYNC_EVENT, onLocalSync);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(SYNC_EVENT, onLocalSync);
    };
  }, [key, read]);

  const update = useCallback(
    (next: T | ((current: T) => T)) => {
      const resolved =
        typeof next === 'function' ? (next as (current: T) => T)(valueRef.current) : next;

      valueRef.current = resolved;
      setValue(resolved);

      try {
        window.localStorage.setItem(key, JSON.stringify(resolved));
        window.dispatchEvent(
          new CustomEvent<SyncDetail>(SYNC_EVENT, {
            detail: { key, source: instanceRef.current },
          }),
        );
      } catch {
        return;
      }
    },
    [key],
  );

  return [value, update, hydrated];
}
