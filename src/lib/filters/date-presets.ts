import { daysAgoIsoDate, toIsoDate } from '@/lib/utils/date';

export type DateRange = {
  from: string | null;
  to: string | null;
};

export type DatePresetId = 'any' | 'today' | 'week' | 'month';

export const DATE_PRESETS: readonly { id: DatePresetId; label: string; days: number | null }[] = [
  { id: 'any', label: 'Any time', days: null },
  { id: 'today', label: 'Today', days: 0 },
  { id: 'week', label: 'Last 7 days', days: 7 },
  { id: 'month', label: 'Last 30 days', days: 30 },
];

function presetToRange(days: number | null): DateRange {
  if (days === null) return { from: null, to: null };
  return { from: daysAgoIsoDate(days), to: toIsoDate(new Date()) };
}

export function matchPreset(range: DateRange): DatePresetId | null {
  const found = DATE_PRESETS.find((preset) => {
    const candidate = presetToRange(preset.days);
    return candidate.from === range.from && candidate.to === range.to;
  });
  return found?.id ?? null;
}

export function presetById(id: DatePresetId): DateRange {
  const preset = DATE_PRESETS.find((entry) => entry.id === id);
  return presetToRange(preset?.days ?? null);
}
