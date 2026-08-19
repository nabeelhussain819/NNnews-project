'use client';

import { CalendarDays, SlidersHorizontal } from 'lucide-react';

import type { FiltersController } from '@/hooks/useFilters';

import { Button } from '@/components/ui/Button';
import { Select, TextInput } from '@/components/ui/Field';
import {
  DATE_PRESETS,
  matchPreset,
  presetById,
  type DatePresetId,
} from '@/lib/filters/date-presets';
import { toIsoDate } from '@/lib/utils/date';

const PRESET_OPTIONS = DATE_PRESETS.map((preset) => ({ value: preset.id, label: preset.label }));

export type InlineFilterBarProps = {
  filters: FiltersController;
  onOpenFilters: () => void;
};

export function InlineFilterBar({ filters, onOpenFilters }: InlineFilterBarProps) {
  const { query, patch, activeCount } = filters;
  const today = toIsoDate(new Date()) ?? undefined;
  const activePreset = matchPreset({ from: query.from, to: query.to });

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-y border-line bg-surface-raised px-4 py-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <CalendarDays className="size-5 shrink-0 text-brand" aria-hidden />

        <Select<DatePresetId>
          aria-label="Date range preset"
          value={activePreset ?? 'any'}
          options={PRESET_OPTIONS}
          onValueChange={(id) => patch(presetById(id))}
          className="h-11 w-auto min-w-40 text-base"
        />

        <div className="hidden items-center gap-1.5 sm:flex">
          <TextInput
            type="date"
            aria-label="From date"
            max={query.to ?? today}
            value={query.from ?? ''}
            onChange={(event) => patch({ from: event.target.value || null })}
            className="h-11 w-44 text-base"
          />
          <span className="text-sm text-muted">to</span>
          <TextInput
            type="date"
            aria-label="To date"
            min={query.from ?? undefined}
            max={today}
            value={query.to ?? ''}
            onChange={(event) => patch({ to: event.target.value || null })}
            className="h-11 w-44 text-base"
          />
        </div>
      </div>

      <Button
        variant="secondary"
        onClick={onOpenFilters}
        icon={<SlidersHorizontal className="size-5" aria-hidden />}
      >
        Filters
        {activeCount > 0 ? (
          <span className="ml-1 bg-brand px-1.5 py-0.5 text-[11px] font-semibold text-brand-contrast">
            {activeCount}
          </span>
        ) : null}
      </Button>
    </div>
  );
}
