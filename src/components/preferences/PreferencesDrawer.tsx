'use client';

import { useMemo, useState } from 'react';

import type { ArticleFacets } from '@/types/article';
import type { MetaResponse } from '@/types/api';
import type { PreferencesController } from '@/hooks/usePreferences';

import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { Field, TextInput } from '@/components/ui/Field';
import { ChipMultiSelect, FilterSection, type ChipOption } from '@/components/filters/FilterSection';
import { Chip } from '@/components/ui/Chip';
import { uniqueBy } from '@/lib/utils/array';

export type PreferencesDrawerProps = {
  open: boolean;
  onClose: () => void;
  controller: PreferencesController;
  meta: MetaResponse | undefined;
  facets: ArticleFacets;
};

export function PreferencesDrawer({ open, onClose, controller, meta, facets }: PreferencesDrawerProps) {
  const { preferences, toggleValue, setValues, reset } = controller;
  const [authorDraft, setAuthorDraft] = useState('');

  const providerOptions: ChipOption[] = (meta?.providers ?? []).map((provider) => ({
    value: provider.id,
    label: provider.label,
    disabled: !provider.configured,
  }));

  const categoryOptions: ChipOption[] = (meta?.categories ?? []).map((category) => ({
    value: category.id,
    label: category.label,
  }));

  const sourceOptions = useMemo<ChipOption[]>(() => {
    const curated = (meta?.sources ?? []).map((source) => ({ value: source.id, label: source.name }));
    const seen = facets.sources.map((facet) => ({ value: facet.value, label: facet.label }));
    return uniqueBy([...curated, ...seen], (option) => option.value);
  }, [meta, facets.sources]);

  const suggestedAuthors = useMemo(
    () => facets.authors.slice(0, 8).filter((facet) => !preferences.authors.includes(facet.value)),
    [facets.authors, preferences.authors],
  );

  function addAuthor(name: string) {
    const trimmed = name.trim();
    if (trimmed.length === 0 || preferences.authors.includes(trimmed)) return;
    setValues('authors', [...preferences.authors, trimmed]);
    setAuthorDraft('');
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Your feed"
      description="Pick what “For you” should show. Saved on this device."
      footer={
        <div className="flex items-center justify-between gap-3">
          <Button variant="ghost" size="sm" onClick={reset}>
            Reset all
          </Button>
          <Button variant="primary" onClick={onClose}>
            Done
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        <FilterSection title="Preferred sources">
          <ChipMultiSelect
            options={providerOptions}
            selected={preferences.providers}
            onToggle={(value) => toggleValue('providers', value)}
            emptyMessage="Loading providers…"
          />
        </FilterSection>

        <FilterSection title="Preferred categories">
          <ChipMultiSelect
            options={categoryOptions}
            selected={preferences.categories}
            onToggle={(value) => toggleValue('categories', value)}
          />
        </FilterSection>

        <FilterSection title="Preferred publications">
          <ChipMultiSelect
            options={sourceOptions}
            selected={preferences.sources}
            onToggle={(value) => toggleValue('sources', value)}
          />
        </FilterSection>

        <FilterSection title="Preferred authors">
          <form
            className="flex items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              addAuthor(authorDraft);
            }}
          >
            <div className="flex-1">
              <Field label="Add an author">
                <TextInput
                  value={authorDraft}
                  onChange={(event) => setAuthorDraft(event.target.value)}
                  placeholder="e.g. Hannah Devlin"
                />
              </Field>
            </div>
            <Button type="submit" variant="primary" disabled={authorDraft.trim().length === 0}>
              Add
            </Button>
          </form>

          {preferences.authors.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {preferences.authors.map((author) => (
                <Chip
                  key={author}
                  onRemove={() => toggleValue('authors', author)}
                  removeLabel={`Remove ${author}`}
                >
                  {author}
                </Chip>
              ))}
            </div>
          ) : null}

          {suggestedAuthors.length > 0 ? (
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] text-muted">Suggested from your current results</span>
              <ChipMultiSelect
                options={suggestedAuthors.map((facet) => ({
                  value: facet.value,
                  label: facet.label,
                  count: facet.count,
                }))}
                selected={preferences.authors}
                onToggle={(value) => toggleValue('authors', value)}
              />
            </div>
          ) : null}
        </FilterSection>
      </div>
    </Drawer>
  );
}
