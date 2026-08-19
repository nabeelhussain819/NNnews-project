'use client';

import { useCallback } from 'react';

import type { CategoryId, ProviderId } from '@/types/article';
import type { UserPreferences } from '@/types/filters';

import { CATEGORY_IDS } from '@/lib/providers/taxonomy';
import { PROVIDER_IDS } from '@/lib/query/schema';
import { toggle } from '@/lib/utils/array';
import { asArray, asString, filterEnum, isRecord } from '@/lib/utils/guards';
import { useLocalStorage } from './useLocalStorage';

const STORAGE_KEY = 'news-aggregator:preferences:v1';

export const EMPTY_PREFERENCES: UserPreferences = {
  providers: [],
  categories: [],
  sources: [],
  authors: [],
};

function parsePreferences(raw: unknown): UserPreferences {
  if (!isRecord(raw)) return EMPTY_PREFERENCES;

  const strings = (value: unknown) => asArray(value).map((item) => asString(item)).filter(Boolean);

  return {
    providers: filterEnum<ProviderId>(strings(raw.providers), PROVIDER_IDS),
    categories: filterEnum<CategoryId>(strings(raw.categories), CATEGORY_IDS),
    sources: strings(raw.sources),
    authors: strings(raw.authors),
  };
}

export type PreferencesController = {
  preferences: UserPreferences;
  hydrated: boolean;
  hasPreferences: boolean;
  toggleValue: (key: keyof UserPreferences, value: string) => void;
  setValues: <K extends keyof UserPreferences>(key: K, values: UserPreferences[K]) => void;
  reset: () => void;
};

export function usePreferences(): PreferencesController {
  const [preferences, setPreferences, hydrated] = useLocalStorage<UserPreferences>(
    STORAGE_KEY,
    EMPTY_PREFERENCES,
    parsePreferences,
  );

  const toggleValue = useCallback<PreferencesController['toggleValue']>(
    (key, value) => {
      setPreferences((current) => ({
        ...current,
        [key]: toggle(current[key] as string[], value),
      }));
    },
    [setPreferences],
  );

  const setValues = useCallback<PreferencesController['setValues']>(
    (key, values) => {
      setPreferences((current) => ({ ...current, [key]: values }));
    },
    [setPreferences],
  );

  const reset = useCallback(() => setPreferences(EMPTY_PREFERENCES), [setPreferences]);

  const hasPreferences = Object.values(preferences).some((values) => values.length > 0);

  return { preferences, hydrated, hasPreferences, toggleValue, setValues, reset };
}
