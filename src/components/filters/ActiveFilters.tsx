'use client';

import { useMemo } from 'react';

import type { MetaResponse } from '@/types/api';
import type { ArticleQuery } from '@/types/filters';
import type { FiltersController } from '@/hooks/useFilters';

import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { categoryLabel } from '@/lib/providers/taxonomy';
import { formatAbsolute } from '@/lib/utils/date';

type ActiveFilter = {
  key: string;
  label: string;
  remove: () => void;
};

export function ActiveFilters({ filters, meta }: { filters: FiltersController; meta: MetaResponse | undefined }) {
  const { query, patch, toggleValue, reset } = filters;

  const active = useMemo<ActiveFilter[]>(() => {
    const sourceNames = new Map<string, string>(
      (meta?.sources ?? []).map((source) => [source.id, source.name]),
    );
    const providerNames = new Map<string, string>(
      (meta?.providers ?? []).map((provider) => [provider.id, provider.label]),
    );

    const listFilter = (
      key: Extract<keyof ArticleQuery, 'categories' | 'sources' | 'authors' | 'providers'>,
      values: readonly string[],
      labelOf: (value: string) => string,
    ): ActiveFilter[] =>
      values.map((value) => ({
        key: `${key}:${value}`,
        label: labelOf(value),
        remove: () => toggleValue(key, value),
      }));

    return [
      ...(query.q ? [{ key: 'q', label: `“${query.q}”`, remove: () => patch({ q: '' }) }] : []),
      ...listFilter('providers', query.providers, (value) => providerNames.get(value) ?? value),
      ...listFilter('categories', query.categories, (value) => categoryLabel(value)),
      ...listFilter('sources', query.sources, (value) => sourceNames.get(value) ?? value),
      ...listFilter('authors', query.authors, (value) => value),
      ...(query.from
        ? [{ key: 'from', label: `From ${formatAbsolute(query.from)}`, remove: () => patch({ from: null }) }]
        : []),
      ...(query.to
        ? [{ key: 'to', label: `To ${formatAbsolute(query.to)}`, remove: () => patch({ to: null }) }]
        : []),
    ];
  }, [query, meta, patch, toggleValue]);

  if (active.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {active.map((filter) => (
        <Chip key={filter.key} onRemove={filter.remove} removeLabel={`Remove ${filter.label} filter`}>
          {filter.label}
        </Chip>
      ))}
      <Button variant="ghost" size="sm" onClick={reset}>
        Clear all
      </Button>
    </div>
  );
}
