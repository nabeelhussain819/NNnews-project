'use client';

import { RotateCcw } from 'lucide-react';
import { useMemo } from 'react';

import type { ArticleFacets } from '@/types/article';
import type { MetaResponse } from '@/types/api';
import type { SortOrder } from '@/types/filters';
import type { FiltersController } from '@/hooks/useFilters';

import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Field';
import { ChipMultiSelect, FilterSection, type ChipOption } from './FilterSection';
import { uniqueBy } from '@/lib/utils/array';

const SORT_OPTIONS: readonly { value: SortOrder; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'relevance', label: 'Most relevant' },
];
export type FilterPanelProps = {
  filters: FiltersController;
  meta: MetaResponse | undefined;
  facets: ArticleFacets;
};

export function FilterPanel({ filters, meta, facets }: FilterPanelProps) {
  const { query, patch, toggleValue, reset } = filters;

  const providerOptions: ChipOption[] = (meta?.providers ?? []).map((provider) => ({
    value: provider.id,
    label: provider.label,
    disabled: !provider.configured,
  }));

  const categoryCounts = new Map(facets.categories.map((facet) => [facet.value, facet.count]));

  const categoryOptions: ChipOption[] = (meta?.categories ?? []).map((category) => ({
    value: category.id,
    label: category.label,
    count: categoryCounts.get(category.id),
  }));

  const sourceOptions = useMemo<ChipOption[]>(() => {
    const curated = (meta?.sources ?? []).map((source) => ({ value: source.id, label: source.name }));
    const fromResults = facets.sources.map((facet) => ({
      value: facet.value,
      label: facet.label,
      count: facet.count,
    }));
    return uniqueBy([...fromResults, ...curated], (option) => option.value);
  }, [meta, facets.sources]);

  const authorOptions = useMemo<ChipOption[]>(
    () =>
      facets.authors.slice(0, 12).map((facet) => ({
        value: facet.value,
        label: facet.label,
        count: facet.count,
      })),
    [facets.authors],
  );

  return (
    <div className="flex flex-col gap-6">
      <FilterSection
        title="Sources"
        action={
          <Button variant="ghost" size="sm" onClick={reset} icon={<RotateCcw className="size-3" />}>
            Reset
          </Button>
        }
      >
        <ChipMultiSelect
          options={providerOptions}
          selected={query.providers}
          onToggle={(value) => toggleValue('providers', value)}
          emptyMessage="Loading providers…"
        />
        {providerOptions.some((option) => option.disabled) ? (
          <p className="text-[11px] leading-4 text-muted">
            Greyed-out providers have no API key configured.
          </p>
        ) : null}
      </FilterSection>

      <FilterSection title="Category">
        <ChipMultiSelect
          options={categoryOptions}
          selected={query.categories}
          onToggle={(value) => toggleValue('categories', value)}
        />
      </FilterSection>

      <FilterSection title="Publication">
        <ChipMultiSelect
          options={sourceOptions}
          selected={query.sources}
          onToggle={(value) => toggleValue('sources', value)}
        />
      </FilterSection>

      <FilterSection title="Author">
        <ChipMultiSelect
          options={authorOptions}
          selected={query.authors}
          onToggle={(value) => toggleValue('authors', value)}
          emptyMessage="Authors appear here once articles load."
        />
      </FilterSection>

      <FilterSection title="Sort">
        <Select value={query.sort} options={SORT_OPTIONS} onValueChange={(sort) => patch({ sort })} />
      </FilterSection>
    </div>
  );
}
